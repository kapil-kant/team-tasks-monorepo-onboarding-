import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { createRisk, deleteRisk, fetchRisks } from '../api/risks';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { PageHeader } from '../components/common/PageHeader';
import { Pagination } from '../components/common/Pagination';
import { ResourceForm } from '../components/common/ResourceForm';
import { useAuth } from '../hooks/useAuth';
import { Risk } from '../types';
import { errorMessage } from '../utils/errors';
import { describeItem, FieldDef } from '../utils/formValues';

const FIELDS: FieldDef[] = [
  { name: 'title', label: 'Title', kind: 'text', required: true, max: 200 },
  { name: 'severity', label: 'Severity', kind: 'select', options: ['LOW', 'MEDIUM', 'HIGH'] },
  { name: 'state', label: 'State', kind: 'select', options: ['OPEN', 'MITIGATED', 'CLOSED'] },
  { name: 'mitigation', label: 'Mitigation', kind: 'textarea', max: 1000 },
];

const FILTER_OPTIONS = ['LOW', 'MEDIUM', 'HIGH'];

export function RisksPage() {
  const { projectId = '' } = useParams();
  const { user } = useAuth();
  const [items, setItems] = useState<Risk[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRisks(projectId, page, filter || undefined)
      .then((result) => {
        setItems(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [projectId, page, filter, reloadKey]);

  async function handleCreate(payload: Record<string, unknown>) {
    try {
      await createRisk(projectId, payload);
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
      await deleteRisk(id);
      setError(null);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div>
      <PageHeader title="Risks" />
      <ResourceForm fields={FIELDS} submitLabel="Add" onSubmit={handleCreate} />
      <label>
        Severity{' '}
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
      {items.length === 0 && !error && <EmptyState message="No risks yet." />}
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <strong>{item.title}</strong> {describeItem(FIELDS, item as unknown as Record<string, unknown>)}{' '}
            {user?.role === 'ADMIN' || item.createdById === user?.id && (
              <button type="button" onClick={() => handleDelete(item.id)}>
                Delete
              </button>
            )}
          </li>
        ))}
      </ul>
      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
    </div>
  );
}
