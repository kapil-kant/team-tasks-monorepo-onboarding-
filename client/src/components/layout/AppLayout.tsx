import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';

export function AppLayout() {
  const { user, logout } = useAuth();
  const { unread } = useNotifications();
  const isAdmin = user?.role === 'ADMIN';
  return (
    <div>
      <nav>
        <Link to="/">Dashboard</Link> <Link to="/projects">Projects</Link> <Link to="/holidays">Holidays</Link>{' '}
        <Link to="/notifications">Notifications{unread > 0 ? ` (${unread})` : ''}</Link>
        {isAdmin && (
          <>
            {' '}
            <Link to="/departments">Departments</Link> <Link to="/designations">Designations</Link>
          </>
        )}
        <span>
          {' '}
          {user?.name} ({user?.role}){' '}
        </span>
        <button type="button" onClick={logout}>
          Log out
        </button>
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
