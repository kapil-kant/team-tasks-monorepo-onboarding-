import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export function AppLayout() {
  const { user, logout } = useAuth();
  return (
    <div>
      <nav>
        <Link to="/">Projects</Link>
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
