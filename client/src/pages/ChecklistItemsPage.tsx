import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { createChecklistItem, deleteChecklistItem, fetchChecklistItems } from '../api/checklist-items';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { PageHeader } from '../components/common/PageHeader';
import { Pagination } from '../components/common/Pagination';
import { ResourceForm } from '../components/common/ResourceForm';
import { useAuth } from '../hooks/useAuth';
import { ChecklistItem } from '../types';
import { errorMessage } from '../utils/errors';
import { describeItem, FieldDef } from '../utils/formValues';

const FIELDS: FieldDef[] = [
  { name: 'text', label: 'Text', kind: 'text', required: true, max: 300 },
  { name: 'done', label: 'Done', kind: 'checkbox' },
  { name: 'position', label: 'Position', kind: 'number', min: 0, max: 10000 },
];

export function ChecklistItemsPage() {
  const { projectId = '' } = useParams();
  const { user } = useAuth();
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchChecklistItems(projectId, page)
      .then((result) => {
        setItems(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [projectId, page, reloadKey]);

  async function handleCreate(payload: Record<string, unknown>) {
    try {
      await createChecklistItem(projectId, payload);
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
      await deleteChecklistItem(id);
      setError(null);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div>
      <PageHeader title="ChecklistItems" />
      <ResourceForm fields={FIELDS} submitLabel="Add" onSubmit={handleCreate} />
      <ErrorMessage message={error} />
      {items.length === 0 && !error && <EmptyState message="No checklist items yet." />}
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <strong>{item.text}</strong> {describeItem(FIELDS, item as unknown as Record<string, unknown>)}{' '}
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
