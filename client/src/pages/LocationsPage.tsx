import { useEffect, useState } from 'react';
import { createLocation, deleteLocation, fetchLocations } from '../api/locations';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { PageHeader } from '../components/common/PageHeader';
import { Pagination } from '../components/common/Pagination';
import { ResourceForm } from '../components/common/ResourceForm';
import { useAuth } from '../hooks/useAuth';
import { Location } from '../types';
import { errorMessage } from '../utils/errors';
import { describeItem, FieldDef } from '../utils/formValues';

const FIELDS: FieldDef[] = [
  { name: 'name', label: 'Name', kind: 'text', required: true, max: 100 },
  { name: 'city', label: 'City', kind: 'text', max: 100 },
  { name: 'country', label: 'Country', kind: 'text', max: 100 },
  { name: 'capacity', label: 'Capacity', kind: 'number', min: 0, max: 100000 },
];

export function LocationsPage() {
  const { user } = useAuth();
  const canWrite = user?.role === 'ADMIN';
  const [items, setItems] = useState<Location[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLocations(page)
      .then((result) => {
        setItems(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [page, reloadKey]);

  async function handleCreate(payload: Record<string, unknown>) {
    try {
      await createLocation(payload);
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
      await deleteLocation(id);
      setError(null);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div>
      <PageHeader title="Locations" />
      {canWrite && <ResourceForm fields={FIELDS} submitLabel="Add" onSubmit={handleCreate} />}
      <ErrorMessage message={error} />
      {items.length === 0 && !error && <EmptyState message="No locations yet." />}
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
