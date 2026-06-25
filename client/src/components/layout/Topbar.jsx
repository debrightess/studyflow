import { useLocation } from 'react-router-dom';
import { Bell, Flame } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const TITLES = {
  '/':          { title: 'Dashboard',   sub: 'Your daily study overview' },
  '/courses':   { title: 'My Courses',  sub: 'Track all your modules'    },
  '/tasks':     { title: 'Tasks',       sub: 'Assignments & deadlines'   },
  '/timer':     { title: 'Focus Timer', sub: 'Pomodoro study sessions'   },
  '/analytics': { title: 'Analytics',   sub: 'Progress & performance'    },
};

const today = new Date().toLocaleDateString('en-GB', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});

export default function Topbar() {
  const { pathname } = useLocation();
  const { user }     = useAuth();
  const page         = TITLES[pathname] || TITLES['/'];

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  return (
    <header className="topbar">
      <div>
        <div className="topbar-title">{page.title}</div>
        <div className="topbar-date">{today} · Semester 2</div>
      </div>

      <div className="topbar-right">
        {/* Streak */}
        <div className="topbar-badge">
          <Flame size={14} />
          <span>{user?.streak ?? 7}-day streak</span>
        </div>

        {/* Notifications */}
        <button
          className="btn btn-secondary btn-icon"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={16} />
        </button>

        {/* Avatar */}
        <div className="topbar-avatar" title={user?.name}>
          {initials}
        </div>
      </div>
    </header>
  );
}
