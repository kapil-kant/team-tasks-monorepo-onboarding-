import { useEffect, useState } from 'react';
import { decideLeaveRequest, fetchPendingLeaveRequests } from '../api/leave';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { PageHeader } from '../components/common/PageHeader';
import { Pagination } from '../components/common/Pagination';
import { useAuth } from '../hooks/useAuth';
import { LeaveRequestWithUser } from '../types';
import { errorMessage } from '../utils/errors';

export function LeaveApprovalsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [items, setItems] = useState<LeaveRequestWithUser[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) {
      return;
    }
    fetchPendingLeaveRequests(page)
      .then((result) => {
        setItems(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [isAdmin, page, reloadKey]);

  async function handleDecide(id: string, status: 'APPROVED' | 'REJECTED') {
    if (busyId) {
      return;
    }
    setBusyId(id);
    try {
      await decideLeaveRequest(id, status, notes[id]);
      setError(null);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  if (!isAdmin) {
    return <p>Admins only.</p>;
  }

  return (
    <div>
      <PageHeader title="Leave approvals" />
      <ErrorMessage message={error} />
      {items.length === 0 && !error && <EmptyState message="No leave requests are waiting." />}
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <strong>{item.user.name}</strong> · {item.type} · {new Date(item.startDate).toLocaleDateString()} –{' '}
            {new Date(item.endDate).toLocaleDateString()}
            {item.reason ? ` · ${item.reason}` : ''}{' '}
            <input
              maxLength={500}
              placeholder="Note"
              value={notes[item.id] ?? ''}
              onChange={(event) => setNotes((current) => ({ ...current, [item.id]: event.target.value }))}
            />{' '}
            <button type="button" disabled={busyId === item.id} onClick={() => void handleDecide(item.id, 'APPROVED')}>
              Approve
            </button>{' '}
            <button type="button" disabled={busyId === item.id} onClick={() => void handleDecide(item.id, 'REJECTED')}>
              Reject
            </button>
          </li>
        ))}
      </ul>
      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
    </div>
  );
}
