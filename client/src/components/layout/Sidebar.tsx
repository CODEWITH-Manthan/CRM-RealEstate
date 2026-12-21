import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  BadgeIndianRupee,
  BarChart3,
  Boxes,
  Building2,
  Calendar,
  ChevronsUpDown,
  ClipboardCheck,
  FileText,
  Landmark,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  ShieldCheck,
  ShoppingCart,
  Truck,
  UserSearch,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import { NAV_GROUPS, ROLE_PROFILES } from '../../lib/constants';

const ICON_MAP: Record<string, LucideIcon> = {
  LayoutDashboard,
  UserSearch,
  Users,
  FileText,
  Calendar,
  Building2,
  ClipboardCheck,
  ShoppingCart,
  Boxes,
  Truck,
  Receipt,
  Landmark,
  BadgeIndianRupee,
  BarChart3,
  ShieldCheck,
};

export function Sidebar({
  collapsed,
  onToggleCollapse,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
}) {
  const { activeRole, setActiveRoleId, canAccessModule } = useAuth();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  return (
    <aside
      className={`${
        collapsed ? 'w-20' : 'w-64'
      } shrink-0 min-h-screen bg-surface-sidebar text-white border-r border-white/10 flex flex-col justify-between transition-[width] duration-200 sticky top-0 h-screen`}
    >
      <div className="flex flex-col min-h-0 flex-1">
        {/* Brand Header */}
        <div className="h-16 px-lg flex items-center justify-between border-b border-white/10 shrink-0">
          <Link to="/dashboard" className="flex items-center gap-md min-w-0">
            <div className="w-8 h-8 rounded bg-primary text-white flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="font-headline text-title-md text-white leading-none truncate">
                  BuildCore
                </div>
                <div className="font-body text-label-sm text-white/70 mt-xs truncate">
                  Real Estate ERP
                </div>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="text-white/70 hover:text-white p-xs rounded hover:bg-white/10 shrink-0"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="p-md flex flex-col gap-lg overflow-y-auto flex-1" aria-label="Main Navigation">
          {NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter((item) => canAccessModule(item.module));
            if (visibleItems.length === 0) return null;
            return (
              <div key={group.label} className="flex flex-col gap-xs">
                {!collapsed && (
                  <div className="px-sm font-body text-label-sm uppercase text-white/55 mb-xs">
                    {group.label}
                  </div>
                )}
                {visibleItems.map((item) => {
                  const Icon = ICON_MAP[item.icon] ?? LayoutDashboard;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center ${
                          collapsed ? 'justify-center px-sm' : 'justify-between px-sm'
                        } py-sm rounded font-body text-label-lg transition-colors duration-150 ${
                          isActive
                            ? 'bg-success/20 text-white border-l-[3px] border-success'
                            : 'text-white/80 hover:bg-white/10 hover:text-white border-l-[3px] border-transparent'
                        }`
                      }
                    >
                      <span className="flex items-center gap-md min-w-0">
                        <Icon className="w-4 h-4 shrink-0" />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </span>
                      {!collapsed && item.badge && (
                        <span className="px-sm py-[2px] rounded-full bg-white/15 text-white font-mono text-[11px] tabular-nums">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile + Role Preview Switcher */}
      <div className="p-md border-t border-white/10 relative shrink-0">
        {roleMenuOpen && (
          <div className="absolute bottom-20 left-md right-md bg-surface-card border border-outline-strong rounded-md p-sm z-40 shadow-2xl max-h-80 overflow-y-auto text-on-surface">
            <div className="px-sm py-xs border-b border-outline mb-xs">
              <div className="font-body text-label-sm uppercase text-primary">
                Prototype Role Preview
              </div>
              <div className="font-body text-[11px] text-on-surface-muted">
                Demo switcher — server enforces real RBAC
              </div>
            </div>
            <div className="flex flex-col gap-xs">
              {ROLE_PROFILES.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => {
                    setActiveRoleId(role.id);
                    setRoleMenuOpen(false);
                  }}
                  className={`w-full text-left px-sm py-xs rounded flex items-center justify-between text-body-sm ${
                    role.id === activeRole.id
                      ? 'bg-primary-container text-on-primary-container font-semibold'
                      : 'text-on-surface hover:bg-surface-elevated'
                  }`}
                >
                  <span className="truncate">{role.label}</span>
                  <span className="font-mono text-[11px] text-on-surface-muted ml-sm">
                    {role.initials}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setRoleMenuOpen((v) => !v)}
          className="w-full text-left flex items-center justify-between gap-sm p-sm rounded bg-white/10 hover:bg-white/15 border border-white/15 transition-colors"
        >
          <div className="flex items-center gap-sm min-w-0">
            <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-headline text-label-sm shrink-0">
              {activeRole.initials}
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="font-body text-label-lg text-white leading-tight truncate">
                  {activeRole.name}
                </div>
                <div className="font-body text-[11px] text-white/70 truncate">
                  {activeRole.label}
                </div>
              </div>
            )}
          </div>
          {!collapsed && <ChevronsUpDown className="w-4 h-4 text-white/70 shrink-0" />}
        </button>
      </div>
    </aside>
  );
}
