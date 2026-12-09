import { useEffect, useState } from 'react';
import { createTag, deleteTag, fetchTags } from '../api/tags';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { PageHeader } from '../components/common/PageHeader';
import { Pagination } from '../components/common/Pagination';
import { ResourceForm } from '../components/common/ResourceForm';
import { Tag } from '../types';
import { errorMessage } from '../utils/errors';
import { describeItem, FieldDef } from '../utils/formValues';

const FIELDS: FieldDef[] = [
  { name: 'name', label: 'Name', kind: 'text', required: true, max: 50 },
  { name: 'description', label: 'Description', kind: 'textarea', max: 200 },
];

export function TagsPage() {
  const [items, setItems] = useState<Tag[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTags(page)
      .then((result) => {
        setItems(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [page, reloadKey]);

  async function handleCreate(payload: Record<string, unknown>) {
    try {
      await createTag(payload);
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
      await deleteTag(id);
      setError(null);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div>
      <PageHeader title="Tags" />
      <ResourceForm fields={FIELDS} submitLabel="Add" onSubmit={handleCreate} />
      <ErrorMessage message={error} />
      {items.length === 0 && !error && <EmptyState message="No tags yet." />}
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <strong>{item.name}</strong> {describeItem(FIELDS, item as unknown as Record<string, unknown>)}{' '}
            {true && (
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
