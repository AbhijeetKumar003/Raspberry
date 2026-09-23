import { NavLink } from 'react-router-dom';
import { APP_NAME } from '@/config';
import { useTheme } from '@/context/themeContext';
import { ChevronIcon, GridIcon, ListIcon, LogoutIcon, MoonIcon, PieIcon, SunIcon } from './icons';
import { IconButton } from '@/components/ui/IconButton';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  userName: string;
  onLogout: () => void;
}

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: GridIcon, end: true },
  { to: '/transactions', label: 'Transactions', icon: ListIcon, end: false },
  { to: '/budgets', label: 'Budgets', icon: PieIcon, end: false },
];

export function Sidebar({ isOpen, onToggle, userName, onLogout }: SidebarProps) {
  const { theme, toggleTheme } = useTheme();
  const initial = userName.trim().charAt(0).toUpperCase() || '?';

  return (
    <aside className={`sidebar ${isOpen ? '' : 'is-collapsed'}`} aria-label="Main navigation">
      <div className="sidebar-brand">
        <span className="sidebar-mark" aria-hidden="true">
          ◆
        </span>
        {isOpen && <span className="sidebar-wordmark">{APP_NAME}</span>}
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `sidebar-link ${isActive ? 'is-active' : ''}`}
          >
            <Icon />
            {isOpen && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <span className="sidebar-avatar" aria-hidden="true">
            {initial}
          </span>
          {isOpen && <span className="sidebar-username">{userName}</span>}
        </div>
        <div className="sidebar-actions">
          <IconButton
            label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            onClick={toggleTheme}
          >
            {theme === 'light' ? <MoonIcon /> : <SunIcon />}
          </IconButton>
          <IconButton label="Log out" onClick={onLogout}>
            <LogoutIcon />
          </IconButton>
          <IconButton
            label={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            onClick={onToggle}
            className="sidebar-collapse-btn"
          >
            <ChevronIcon style={{ transform: isOpen ? 'rotate(180deg)' : 'none' }} />
          </IconButton>
        </div>
      </div>
    </aside>
  );
}
