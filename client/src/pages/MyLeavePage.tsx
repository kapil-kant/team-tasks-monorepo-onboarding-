import { useEffect, useState } from 'react';
import { cancelLeaveRequest, createLeaveRequest, fetchLeaveBalance, fetchMyLeaveRequests } from '../api/leave';
import { ConfirmButton } from '../components/common/ConfirmButton';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { PageHeader } from '../components/common/PageHeader';
import { Pagination } from '../components/common/Pagination';
import { ResourceForm } from '../components/common/ResourceForm';
import { LeaveBalance, LeaveRequest } from '../types';
import { errorMessage } from '../utils/errors';
import { FieldDef } from '../utils/formValues';

const FIELDS: FieldDef[] = [
  { name: 'type', label: 'Type', kind: 'select', required: true, options: ['VACATION', 'SICK', 'OTHER'] },
  { name: 'startDate', label: 'Start date', kind: 'date', required: true },
  { name: 'endDate', label: 'End date', kind: 'date', required: true },
  { name: 'reason', label: 'Reason', kind: 'textarea', max: 500 },
];

export function MyLeavePage() {
  const [balance, setBalance] = useState<LeaveBalance | null>(null);
  const [items, setItems] = useState<LeaveRequest[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLeaveBalance(new Date().getFullYear())
      .then(setBalance)
      .catch((err) => setError(errorMessage(err)));
    fetchMyLeaveRequests(page)
      .then((result) => {
        setItems(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [page, reloadKey]);

  async function handleCreate(payload: Record<string, unknown>) {
    try {
      await createLeaveRequest(payload);
      setError(null);
      setPage(1);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
      throw err;
    }
  }

  async function handleCancel(id: string) {
    try {
      await cancelLeaveRequest(id);
      setError(null);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  const today = new Date();

  return (
    <div>
      <PageHeader title="My leave" />
      {balance && (
        <p>
          Vacation days left in {balance.year}: {balance.remaining} of {balance.allowance}
        </p>
      )}
      <ResourceForm fields={FIELDS} submitLabel="Request leave" onSubmit={handleCreate} />
      <ErrorMessage message={error} />
      {items.length === 0 && !error && <EmptyState message="You have no leave requests yet." />}
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <strong>{item.type}</strong> {new Date(item.startDate).toLocaleDateString()} –{' '}
            {new Date(item.endDate).toLocaleDateString()} · {item.status}
            {item.reason ? ` · ${item.reason}` : ''}{' '}
            {(item.status === 'PENDING' || (item.status === 'APPROVED' && new Date(item.startDate) > today)) && (
              <ConfirmButton
                label="Cancel"
                question="Cancel this leave request?"
                onConfirm={() => {
                  void handleCancel(item.id);
                }}
              />
            )}
          </li>
        ))}
      </ul>
      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
    </div>
  );
}
