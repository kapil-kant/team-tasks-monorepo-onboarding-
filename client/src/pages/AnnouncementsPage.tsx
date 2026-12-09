import { useEffect, useState } from 'react';
import { createAnnouncement, deleteAnnouncement, fetchAnnouncements, setAnnouncementPinned } from '../api/announcements';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { PageHeader } from '../components/common/PageHeader';
import { Pagination } from '../components/common/Pagination';
import { ResourceForm } from '../components/common/ResourceForm';
import { useAuth } from '../hooks/useAuth';
import { Announcement } from '../types';
import { errorMessage } from '../utils/errors';
import { describeItem, FieldDef } from '../utils/formValues';

const FIELDS: FieldDef[] = [
  { name: 'title', label: 'Title', kind: 'text', required: true, max: 200 },
  { name: 'body', label: 'Body', kind: 'textarea', required: true, max: 2000 },
  { name: 'status', label: 'Status', kind: 'select', options: ['DRAFT', 'PUBLISHED'] },
  { name: 'publishAt', label: 'Publish at', kind: 'datetime' },
  { name: 'expiresAt', label: 'Expires at', kind: 'datetime' },
];

const FILTER_OPTIONS = ['DRAFT', 'PUBLISHED'];

export function AnnouncementsPage() {
  const { user } = useAuth();
  const canWrite = user?.role === 'ADMIN';
  const [items, setItems] = useState<Announcement[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAnnouncements(page, filter || undefined)
      .then((result) => {
        setItems(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [page, filter, reloadKey]);

  async function handleCreate(payload: Record<string, unknown>) {
    try {
      await createAnnouncement(payload);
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
      await deleteAnnouncement(id);
      setError(null);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleTogglePin(id: string, pinned: boolean) {
    try {
      await setAnnouncementPinned(id, pinned);
      setError(null);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div>
      <PageHeader title="Announcements" />
      {canWrite && <ResourceForm fields={FIELDS} submitLabel="Add" onSubmit={handleCreate} />}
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
      {items.length === 0 && !error && <EmptyState message="No announcements yet." />}
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <strong>{item.title}</strong> {describeItem(FIELDS, item as unknown as Record<string, unknown>)}{' '}
            {item.pinned && <span>Pinned</span>}{' '}
            {canWrite && item.expiresAt && new Date(item.expiresAt) < new Date() && <span>Expired</span>}{' '}
            {canWrite && (
              <button type="button" onClick={() => handleTogglePin(item.id, !item.pinned)}>
                {item.pinned ? 'Unpin' : 'Pin'}
              </button>
            )}{' '}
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
