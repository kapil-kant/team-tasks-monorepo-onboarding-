import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { createExpense, decideExpense, deleteExpense, fetchExpenseDecisions, fetchExpenses } from '../api/expenses';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { PageHeader } from '../components/common/PageHeader';
import { Pagination } from '../components/common/Pagination';
import { ResourceForm } from '../components/common/ResourceForm';
import { useAuth } from '../hooks/useAuth';
import { Expense, ExpenseDecision } from '../types';
import { errorMessage } from '../utils/errors';
import { describeItem, FieldDef } from '../utils/formValues';

const FIELDS: FieldDef[] = [
  { name: 'description', label: 'Description', kind: 'text', required: true, max: 300 },
  { name: 'amountCents', label: 'Amount cents', kind: 'number', required: true, min: 1, max: 1000000000 },
  { name: 'currency', label: 'Currency', kind: 'text', max: 3 },
];

const FILTER_OPTIONS = ['PENDING', 'APPROVED', 'REJECTED'];

export function ExpensesPage() {
  const { projectId = '' } = useParams();
  const { user } = useAuth();
  const [items, setItems] = useState<Expense[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [history, setHistory] = useState<Record<string, ExpenseDecision[]>>({});

  useEffect(() => {
    fetchExpenses(projectId, page, filter || undefined)
      .then((result) => {
        setItems(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [projectId, page, filter, reloadKey]);

  async function handleCreate(payload: Record<string, unknown>) {
    try {
      await createExpense(projectId, payload);
      setError(null);
      setPage(1);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
      throw err;
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteExpense(id);
      setError(null);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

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
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  async function handleHistory(id: string) {
    if (history[id]) {
      setHistory((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
      return;
    }
    try {
      const decisions = await fetchExpenseDecisions(id);
      setHistory((current) => ({ ...current, [id]: decisions }));
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div>
      <PageHeader title="Expenses" />
      <ResourceForm fields={FIELDS} submitLabel="Add" onSubmit={handleCreate} />
      <label>
        Status{' '}
        <select
          value={filter}
          onChange={(event) => {
            setFilter(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All</option>
          {FILTER_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <ErrorMessage message={error} />
      {items.length === 0 && !error && <EmptyState message="No expenses yet." />}
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <strong>{item.description}</strong> {describeItem(FIELDS, item as unknown as Record<string, unknown>)}{' '}
            <span>{item.status}</span>{' '}
            {item.status === 'PENDING' && (user?.role === 'ADMIN' || item.createdById === user?.id) && (
              <button type="button" onClick={() => handleDelete(item.id)}>
                Delete
              </button>
            )}{' '}
            {item.status === 'PENDING' && user?.role === 'ADMIN' && item.createdById !== user?.id && (
              <>
                <button type="button" disabled={busy === item.id} onClick={() => handleDecision(item.id, 'APPROVED')}>
                  Approve
                </button>{' '}
                <input
                  type="text"
                  value={reasons[item.id] ?? ''}
                  maxLength={300}
                  placeholder="Reason (required to reject)"
                  onChange={(event) => setReasons((current) => ({ ...current, [item.id]: event.target.value }))}
                />{' '}
                <button type="button" disabled={busy === item.id} onClick={() => handleDecision(item.id, 'REJECTED')}>
                  Reject
                </button>{' '}
              </>
            )}
            <button type="button" onClick={() => handleHistory(item.id)}>
              History
            </button>
            {history[item.id] && (
              <ul>
                {history[item.id].map((decision) => (
                  <li key={decision.id}>
                    {decision.outcome} by {decision.decidedBy.name} on {decision.createdAt}
                    {decision.reason ? ` — ${decision.reason}` : ''}
                  </li>
                ))}
                {history[item.id].length === 0 && <li>No decisions yet.</li>}
              </ul>
            )}
          </li>
        ))}
      </ul>
      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
    </div>
  );
}
