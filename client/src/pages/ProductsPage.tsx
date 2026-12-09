import { useEffect, useState } from 'react';
import { createProduct, deleteProduct, fetchProducts } from '../api/products';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { PageHeader } from '../components/common/PageHeader';
import { Pagination } from '../components/common/Pagination';
import { ResourceForm } from '../components/common/ResourceForm';
import { useAuth } from '../hooks/useAuth';
import { Product } from '../types';
import { errorMessage } from '../utils/errors';
import { describeItem, FieldDef } from '../utils/formValues';

const FIELDS: FieldDef[] = [
  { name: 'name', label: 'Name', kind: 'text', required: true, max: 150 },
  { name: 'sku', label: 'Sku', kind: 'text', max: 50 },
  { name: 'priceCents', label: 'Price cents', kind: 'number', min: 0, max: 100000000 },
  { name: 'lifecycle', label: 'Lifecycle', kind: 'select', options: ['DRAFT', 'LIVE', 'RETIRED'] },
];

const FILTER_OPTIONS = ['DRAFT', 'LIVE', 'RETIRED'];

export function ProductsPage() {
  const { user } = useAuth();
  const canWrite = user?.role === 'ADMIN';
  const [items, setItems] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProducts(page, filter || undefined)
      .then((result) => {
        setItems(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [page, filter, reloadKey]);

  async function handleCreate(payload: Record<string, unknown>) {
    try {
      await createProduct(payload);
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
      await deleteProduct(id);
      setError(null);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div>
      <PageHeader title="Products" />
      {canWrite && <ResourceForm fields={FIELDS} submitLabel="Add" onSubmit={handleCreate} />}
      <label>
        Lifecycle{' '}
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
      {items.length === 0 && !error && <EmptyState message="No products yet." />}
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <strong>{item.name}</strong> {describeItem(FIELDS, item as unknown as Record<string, unknown>)}{' '}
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
