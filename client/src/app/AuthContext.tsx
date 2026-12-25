import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { apiRequest, post, refreshAccessToken, setAccessToken, setSessionExpiredHandler } from '../lib/api';
import { ROLE_PROFILES, type PermLevel, type RoleId } from '../lib/constants';

/** `CurrentUser` from the server (API_CONTRACT §2.3). Permissions are decided by the server. */
export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  designation?: string;
  departmentId?: string;
  role: { id: string; code: RoleId; name: string; tier: string; dataScope: string };
  moduleLevels: Record<string, PermLevel>;
  navModules: string[];
}

/** Display fields the layout uses (name, initials, role label). */
export interface ActiveRole {
  id: RoleId;
  label: string;
  name: string;
  initials: string;
  tier: string;
}

type Status = 'loading' | 'signed_in' | 'signed_out';

interface AuthContextValue {
  status: Status;
  user: CurrentUser | null;
  activeRole: ActiveRole;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  getPermission: (module: string) => PermLevel;
  canAccessModule: (module: string) => boolean;
  /** True when the user may create or edit in this module (Full, Approve, Edit or Own). */
  canEdit: (module: string) => boolean;
  /** True for Full or Approve. */
  canApprove: (module: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const SIGNED_OUT_ROLE: ActiveRole = { id: 'sales_exec', label: 'Signed out', name: 'Guest', initials: '?', tier: '' };

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}

function toActiveRole(user: CurrentUser): ActiveRole {
  const profile = ROLE_PROFILES.find((r) => r.id === user.role.code);
  return {
    id: user.role.code,
    label: profile?.label ?? user.role.name,
    name: user.name,
    initials: initialsOf(user.name),
    tier: profile?.tier ?? user.role.tier,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<CurrentUser | null>(null);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    setStatus('signed_out');
    queryClient.clear();
  }, [queryClient]);

  // On load, restore the session from the httpOnly refresh cookie (survives page reloads).
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const ok = await refreshAccessToken();
      if (!ok) {
        if (!cancelled) setStatus('signed_out');
        return;
      }
      try {
        const me = await apiRequest<CurrentUser>('/users/me');
        if (!cancelled) {
          setUser(me.data);
          setStatus('signed_in');
        }
      } catch {
        if (!cancelled) clearSession();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  useEffect(() => {
    setSessionExpiredHandler(clearSession);
    return () => setSessionExpiredHandler(null);
  }, [clearSession]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const res = await post<{ accessToken: string; user: CurrentUser }>('/auth/login', { email, password });
      queryClient.clear();
      setAccessToken(res.data.accessToken);
      setUser(res.data.user);
      setStatus('signed_in');
    },
    [queryClient],
  );

  const signOut = useCallback(async () => {
    try {
      await post('/auth/logout', {});
    } catch {
      // The session is cleared locally either way.
    }
    clearSession();
  }, [clearSession]);

  const value = useMemo<AuthContextValue>(() => {
    const getPermission = (module: string): PermLevel => user?.moduleLevels[module] ?? 'No Access';
    return {
      status,
      user,
      activeRole: user ? toActiveRole(user) : SIGNED_OUT_ROLE,
      signIn,
      signOut,
      getPermission,
      canAccessModule: (module) => Boolean(user?.navModules.includes(module)),
      canEdit: (module) => ['Full', 'Approve', 'Edit', 'Own'].includes(getPermission(module)),
      canApprove: (module) => ['Full', 'Approve'].includes(getPermission(module)),
    };
  }, [status, user, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
