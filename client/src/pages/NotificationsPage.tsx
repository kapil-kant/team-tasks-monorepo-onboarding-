import { useEffect, useState } from 'react';
import { fetchNotifications, markAllNotificationsRead, markNotificationRead } from '../api/notifications';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { Pagination } from '../components/common/Pagination';
import { useNotifications } from '../hooks/useNotifications';
import { Notification } from '../types';
import { errorMessage } from '../utils/errors';

export function NotificationsPage() {
  const { refreshUnread } = useNotifications();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchNotifications(page, unreadOnly)
      .then((result) => {
        setNotifications(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [page, unreadOnly]);

  async function handleRead(id: string) {
    try {
      const updated = await markNotificationRead(id);
      setNotifications((current) => current.map((item) => (item.id === id ? updated : item)));
      await refreshUnread();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleReadAll() {
    try {
      await markAllNotificationsRead();
      setNotifications((current) => current.map((item) => ({ ...item, readAt: item.readAt ?? new Date().toISOString() })));
      await refreshUnread();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div>
      <h1>Notifications</h1>
      <label>
        <input
          type="checkbox"
          checked={unreadOnly}
          onChange={(event) => {
            setUnreadOnly(event.target.checked);
            setPage(1);
          }}
        />{' '}
        Unread only
      </label>
      <button type="button" onClick={handleReadAll}>
        Mark all read
      </button>
      <ErrorMessage message={error} />
      <ul>
        {notifications.map((notification) => (
          <li key={notification.id}>
            <span>{notification.readAt ? notification.message : <strong>{notification.message}</strong>}</span>
            {!notification.readAt && (
              <button type="button" onClick={() => handleRead(notification.id)}>
                Mark read
              </button>
            )}
          </li>
        ))}
      </ul>
      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
    </div>
  );
}
