import { NavLink, useNavigate } from 'react-router-dom';
import {
  GraduationCap, LayoutDashboard, BookOpen, CheckSquare,
  Timer, BarChart2, Settings, LogOut, Flame,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/',          label: 'Dashboard',   Icon: LayoutDashboard },
  { to: '/courses',   label: 'My Courses',  Icon: BookOpen        },
  { to: '/tasks',     label: 'Tasks',       Icon: CheckSquare     },
  { to: '/timer',     label: 'Focus Timer', Icon: Timer           },
  { to: '/analytics', label: 'Analytics',   Icon: BarChart2       },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sb-logo">
        <div className="sb-logo-icon">
          <GraduationCap size={18} />
        </div>
        <div>
          <div className="sb-logo-text">StudyFlow</div>
          <div className="sb-logo-subtext">Smart Study Planner</div>
        </div>
      </div>

      {/* Profile */}
      <div className="sb-profile">
        <div className="sb-avatar">{initials}</div>
        <div>
          <div className="sb-profile-name">{user?.name || 'Student'}</div>
          <div className="sb-profile-meta">
            {user?.program || 'Engineering'} · Year {user?.year || 1}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sb-nav" aria-label="Main navigation">
        <div className="sb-nav-label">Menu</div>

        {NAV.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <span className="nav-item-icon">
              <Icon size={17} />
            </span>
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Streak chip */}
      <div className="streak-chip">
        <span>🔥</span>
        <span className="streak-value">{user?.streak ?? 7}</span>
        <div>
          <div className="streak-label">day streak</div>
        </div>
      </div>

      {/* Footer actions */}
      <div className="sb-footer">
        <NavLink to="/settings" className="nav-item">
          <span className="nav-item-icon"><Settings size={16} /></span>
          Settings
        </NavLink>
        <button className="nav-item" onClick={handleLogout}>
          <span className="nav-item-icon"><LogOut size={16} /></span>
          Sign out
        </button>
      </div>
    </aside>
  );
}
