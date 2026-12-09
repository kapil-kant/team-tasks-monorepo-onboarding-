import { createContext, ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { fetchUnreadCount } from '../api/notifications';
import { useAuth } from '../hooks/useAuth';

export interface NotificationContextValue {
  unread: number;
  refreshUnread: () => Promise<void>;
}

export const NotificationContext = createContext<NotificationContextValue | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);

  const refreshUnread = useCallback(async () => {
    setUnread(await fetchUnreadCount());
  }, []);

  useEffect(() => {
    if (!user) {
      return;
    }
    fetchUnreadCount()
      .then(setUnread)
      .catch(() => setUnread(0));
  }, [user]);

  const value = useMemo(() => ({ unread, refreshUnread }), [unread, refreshUnread]);

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}
