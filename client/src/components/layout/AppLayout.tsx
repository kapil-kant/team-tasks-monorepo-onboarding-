import { Link, Outlet } from 'react-router-dom';
import { NAV_ITEMS } from '../../constants/navItems';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';

export function AppLayout() {
  const { user, logout } = useAuth();
  const { unread } = useNotifications();
  const isAdmin = user?.role === 'ADMIN';
  return (
    <div>
      <nav>
        {NAV_ITEMS.filter((item) => isAdmin || !item.adminOnly).map((item) => (
          <Link key={item.path} to={item.path}>
            {item.label}
            {item.path === '/notifications' && unread > 0 ? ` (${unread})` : ''}{' '}
          </Link>
        ))}
        <span>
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
