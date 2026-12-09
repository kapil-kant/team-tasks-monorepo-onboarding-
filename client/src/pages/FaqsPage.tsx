import { useEffect, useState } from 'react';
import { createFaq, deleteFaq, fetchFaqs } from '../api/faqs';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { PageHeader } from '../components/common/PageHeader';
import { Pagination } from '../components/common/Pagination';
import { ResourceForm } from '../components/common/ResourceForm';
import { useAuth } from '../hooks/useAuth';
import { Faq } from '../types';
import { errorMessage } from '../utils/errors';
import { describeItem, FieldDef } from '../utils/formValues';

const FIELDS: FieldDef[] = [
  { name: 'question', label: 'Question', kind: 'text', required: true, max: 300 },
  { name: 'answer', label: 'Answer', kind: 'textarea', required: true, max: 2000 },
  { name: 'position', label: 'Position', kind: 'number', min: 0, max: 10000 },
  { name: 'published', label: 'Published', kind: 'checkbox' },
];

export function FaqsPage() {
  const { user } = useAuth();
  const canWrite = user?.role === 'ADMIN';
  const [items, setItems] = useState<Faq[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchFaqs(page)
      .then((result) => {
        setItems(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [page, reloadKey]);

  async function handleCreate(payload: Record<string, unknown>) {
    try {
      await createFaq(payload);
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
      await deleteFaq(id);
      setError(null);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div>
      <PageHeader title="Faqs" />
      {canWrite && <ResourceForm fields={FIELDS} submitLabel="Add" onSubmit={handleCreate} />}
      <ErrorMessage message={error} />
      {items.length === 0 && !error && <EmptyState message="No FAQs yet." />}
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <strong>{item.question}</strong> {describeItem(FIELDS, item as unknown as Record<string, unknown>)}{' '}
            {canWrite && (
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
