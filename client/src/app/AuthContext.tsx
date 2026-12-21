import { createContext, useContext, useState, type ReactNode } from 'react';
import { ROLE_PROFILES, type PermLevel, type RoleId, type RoleProfile } from '../lib/constants';

interface AuthContextValue {
  /** Active role profile used for navigation preview while backend auth is offline */
  activeRole: RoleProfile;
  setActiveRoleId: (id: RoleId) => void;
  getPermission: (module: string) => PermLevel;
  canAccessModule: (module: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [roleId, setRoleId] = useState<RoleId>(() => {
    try {
      const saved = localStorage.getItem('buildcore-role') as RoleId | null;
      if (saved && ROLE_PROFILES.some((r) => r.id === saved)) return saved;
    } catch {
      // ignore
    }
    return 'super_admin';
  });

  const activeRole = ROLE_PROFILES.find((r) => r.id === roleId) ?? ROLE_PROFILES[0];

  const setActiveRoleId = (id: RoleId) => {
    setRoleId(id);
    try {
      localStorage.setItem('buildcore-role', id);
    } catch {
      // ignore
    }
  };

  const getPermission = (module: string): PermLevel => {
    if (activeRole.modules === 'all') return 'Full';
    return activeRole.perms[module] ?? (activeRole.modules.includes(module) ? 'View' : 'No Access');
  };

  const canAccessModule = (module: string): boolean => {
    if (activeRole.modules === 'all') return true;
    return activeRole.modules.includes(module);
  };

  return (
    <AuthContext.Provider value={{ activeRole, setActiveRoleId, getPermission, canAccessModule }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
