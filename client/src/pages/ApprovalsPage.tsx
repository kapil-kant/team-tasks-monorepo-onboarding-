import { useEffect, useState } from 'react';
import { decideExpense, fetchPendingExpenses } from '../api/expenses';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { PageHeader } from '../components/common/PageHeader';
import { Pagination } from '../components/common/Pagination';
import { useNotifications } from '../hooks/useNotifications';
import { Expense } from '../types';
import { errorMessage } from '../utils/errors';

const REASON_MAX = 300;

export function ApprovalsPage() {
  const { refreshUnread } = useNotifications();
  const [items, setItems] = useState<Expense[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPendingExpenses(page)
      .then((result) => {
        setItems(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [page]);

  async function handleDecision(id: string, decision: 'APPROVED' | 'REJECTED') {
    if (busy) {
      return;
    }
    const reason = (reasons[id] ?? '').trim();
    if (decision === 'REJECTED' && !reason) {
      setError('A rejection needs a reason.');
      return;
    }
    setBusy(id);
    try {
      await decideExpense(id, decision === 'REJECTED' ? { decision, reason } : { decision });
      setError(null);
      setReasons((current) => ({ ...current, [id]: '' }));
      const result = await fetchPendingExpenses(page);
      setItems(result.data);
      setPageSize(result.pageSize);
      setTotal(result.total);
      await refreshUnread();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      <PageHeader title="Approvals" />
      <ErrorMessage message={error} />
      {items.length === 0 && !error && <EmptyState message="No expenses are waiting for approval." />}
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <strong>{item.description}</strong> {item.amountCents} {item.currency ?? ''} — {item.project?.name ?? item.projectId}
            <div>
              <button type="button" disabled={busy === item.id} onClick={() => handleDecision(item.id, 'APPROVED')}>
                Approve
              </button>{' '}
              <input
                type="text"
                value={reasons[item.id] ?? ''}
                maxLength={REASON_MAX}
                placeholder="Reason (required to reject)"
                onChange={(event) => setReasons((current) => ({ ...current, [item.id]: event.target.value }))}
              />{' '}
              <button type="button" disabled={busy === item.id} onClick={() => handleDecision(item.id, 'REJECTED')}>
                Reject
              </button>
            </div>
          </li>
        ))}
      </ul>
      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
    </div>
  );
}
