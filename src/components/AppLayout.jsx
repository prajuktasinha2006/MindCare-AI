import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  SmilePlus,
  BookHeart,
  Wind,
  CalendarCheck,
  MessageCircleHeart,
  Sparkles,
  Gamepad2,
  LifeBuoy,
  Eye,
  EyeOff,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import ThemeToggle from './ThemeToggle';
import { useApp } from '../context/AppContext';

const SIDEBAR_COLLAPSED_KEY = 'mindcare_sidebar_collapsed_v1';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview & Insights', icon: LayoutDashboard },
  { to: '/mood', label: 'Mood Tracker', icon: SmilePlus },
  { to: '/journal', label: 'My Private Journal', icon: BookHeart },
  { to: '/calm', label: 'Calm Space', icon: Wind },
  { to: '/plan', label: 'My Daily Plan', icon: CalendarCheck },
  { to: '/wellness', label: 'Wellness Ideas', icon: Sparkles },
  { to: '/games', label: 'Wellness Games', icon: Gamepad2 },
  { to: '/chat', label: 'AI Chat Companion', icon: MessageCircleHeart },
];

const MOBILE_BOTTOM_ITEMS = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/mood', label: 'Mood', icon: SmilePlus },
  { to: '/journal', label: 'Journal', icon: BookHeart },
  { to: '/calm', label: 'Calm', icon: Wind },
  { to: '/support', label: 'Help', icon: LifeBuoy, isHelp: true },
];

export default function AppLayout({ children }) {
  const { user, privacyBlur, setPrivacyBlur, logout, showToast } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const navigate = useNavigate();

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(collapsed));
    } catch {
      // ignore storage errors
    }
  }, [collapsed]);

  const initials = (user?.name || 'M')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleTogglePrivacy = () => {
    setPrivacyBlur((prev) => {
      const next = !prev;
      showToast(next ? 'Privacy Shield ON: private notes blurred' : 'Privacy Shield OFF');
      return next;
    });
  };

  const handleLogout = () => {
    setDrawerOpen(false);
    logout();
    navigate('/');
  };

  const renderLinks = (onItemClick, isCollapsed = false) => (
    <>
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onItemClick}
          title={isCollapsed ? label : undefined}
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <Icon size={17} />
          <span>{label}</span>
        </NavLink>
      ))}
      <NavLink
        to="/support"
        onClick={onItemClick}
        title={isCollapsed ? 'Crisis & Help' : undefined}
        className={({ isActive }) =>
          `sidebar-link sidebar-link-support ${isActive ? 'active' : ''}`
        }
      >
        <LifeBuoy size={17} />
        <span>Crisis &amp; Help</span>
      </NavLink>
    </>
  );

  return (
    <div className="app-shell">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`app-sidebar ${collapsed ? 'collapsed' : ''}`}
        aria-label="Workspace navigation"
      >
        <div>
          <div className="sidebar-top-row">
            <NavLink to="/" style={{ display: 'inline-block' }} title="MindCare AI">
              <BrandLogo compact />
            </NavLink>
            <div className="sidebar-top-actions">
              <ThemeToggle />
              <button
                type="button"
                className="theme-toggle-btn"
                onClick={() => setCollapsed((c) => !c)}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
              </button>
            </div>
          </div>

          <nav className="sidebar-nav">{renderLinks(undefined, collapsed)}</nav>
        </div>

        <div className="sidebar-footer">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleTogglePrivacy}
            style={{ width: '100%', justifyContent: 'space-between' }}
            title="Blur personal journal and mood notes on screen"
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              {privacyBlur ? <EyeOff size={15} /> : <Eye size={15} />}
              <span className="sidebar-footer-label">Privacy Shield</span>
            </span>
            <span className="sidebar-footer-label">{privacyBlur ? 'ON' : 'OFF'}</span>
          </button>

          <div className="user-pill" title={user?.name}>
            <span className="user-avatar">{initials}</span>
            <div className="user-meta">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">
                {user?.isDemo ? 'Demo Workspace' : 'PostgreSQL Account'}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleLogout}
            style={{ width: '100%' }}
            title="Sign Out"
          >
            <LogOut size={15} />
            <span className="sidebar-footer-label">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="app-main">
        {/* Mobile Top Bar */}
        <header className="app-mobile-header">
          <NavLink to="/dashboard">
            <BrandLogo compact />
          </NavLink>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ThemeToggle />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleTogglePrivacy}
              aria-label="Toggle privacy blur"
              style={{ padding: '7px 10px' }}
            >
              {privacyBlur ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
            <button
              type="button"
              className="mobile-menu-btn"
              style={{ display: 'inline-flex' }}
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={19} />
            </button>
          </div>
        </header>

        <main className="app-content">{children}</main>
      </div>

      {/* Mobile Bottom Tab Bar (< 768px) */}
      <nav className="mobile-bottom-nav" aria-label="Quick navigation">
        {MOBILE_BOTTOM_ITEMS.map(({ to, label, icon: Icon, isHelp }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `mobile-bottom-link ${isHelp ? 'mobile-bottom-link-help' : ''} ${
                isActive ? 'active' : ''
              }`
            }
          >
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Mobile Slide-out Drawer */}
      {drawerOpen && (
        <>
          <div className="mobile-drawer-overlay" onClick={() => setDrawerOpen(false)} />
          <div className="mobile-drawer" role="dialog" aria-label="Mobile navigation drawer">
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 16,
                }}
              >
                <BrandLogo compact />
                <button
                  type="button"
                  className="mobile-menu-btn"
                  style={{ display: 'inline-flex' }}
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                >
                  <X size={19} />
                </button>
              </div>
              <nav className="sidebar-nav" style={{ marginTop: 12 }}>
                {renderLinks(() => setDrawerOpen(false), false)}
              </nav>
            </div>

            <div className="sidebar-footer">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: '0.8rem',
                  color: 'var(--ink-muted)',
                  padding: '0 4px',
                }}
              >
                <ShieldCheck size={15} color="var(--sage)" />
                <span>Saved in local PostgreSQL</span>
              </div>
              <div className="user-pill">
                <span className="user-avatar">{initials}</span>
                <div className="user-meta">
                  <div className="user-name">{user?.name}</div>
                  <div className="user-role">
                    {user?.isDemo ? 'Demo Workspace' : 'PostgreSQL Account'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleLogout}
                style={{ width: '100%' }}
              >
                <LogOut size={15} />
                Sign Out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
