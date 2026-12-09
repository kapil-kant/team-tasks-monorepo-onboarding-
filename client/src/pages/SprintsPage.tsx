import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  completeSprint,
  createSprint,
  deleteSprint,
  fetchSprintProgress,
  fetchSprints,
  fetchSprintTasks,
  startSprint,
} from '../api/sprints';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { PageHeader } from '../components/common/PageHeader';
import { Pagination } from '../components/common/Pagination';
import { ResourceForm } from '../components/common/ResourceForm';
import { TASK_STATUS_OPTIONS } from '../components/TaskRow';
import { useAuth } from '../hooks/useAuth';
import { Sprint, SprintProgress, Task, TaskStatus } from '../types';
import { errorMessage } from '../utils/errors';
import { describeItem, FieldDef } from '../utils/formValues';

const FIELDS: FieldDef[] = [
  { name: 'name', label: 'Name', kind: 'text', required: true, max: 100 },
  { name: 'goal', label: 'Goal', kind: 'textarea', max: 500 },
  { name: 'status', label: 'Status', kind: 'select', options: ['PLANNED', 'ACTIVE', 'CLOSED'] },
  { name: 'startsOn', label: 'Starts on', kind: 'date' },
  { name: 'endsOn', label: 'Ends on', kind: 'date' },
];

const FILTER_OPTIONS = ['PLANNED', 'ACTIVE', 'CLOSED'];

const TASK_STATUS_ORDER: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];

export function SprintsPage() {
  const { projectId = '' } = useParams();
  const { user } = useAuth();
  const [items, setItems] = useState<Sprint[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [openSprintId, setOpenSprintId] = useState<string | null>(null);
  const [progress, setProgress] = useState<SprintProgress | null>(null);
  const [tasksByStatus, setTasksByStatus] = useState<Record<TaskStatus, Task[]> | null>(null);
  const [moveTarget, setMoveTarget] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchSprints(projectId, page, filter || undefined)
      .then((result) => {
        setItems(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [projectId, page, filter, reloadKey]);

  useEffect(() => {
    if (!openSprintId) {
      setProgress(null);
      setTasksByStatus(null);
      return;
    }
    let cancelled = false;
    Promise.all([
      fetchSprintProgress(openSprintId),
      ...TASK_STATUS_ORDER.map((status) => fetchSprintTasks(openSprintId, 1, status)),
    ])
      .then(([progressResult, todo, inProgress, done]) => {
        if (cancelled) {
          return;
        }
        setProgress(progressResult);
        setTasksByStatus({ TODO: todo.data, IN_PROGRESS: inProgress.data, DONE: done.data });
      })
      .catch((err) => {
        if (!cancelled) {
          setError(errorMessage(err));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [openSprintId, reloadKey]);

  function canModify(item: Sprint): boolean {
    return user?.role === 'ADMIN' || item.createdById === user?.id;
  }

  async function handleCreate(payload: Record<string, unknown>) {
    try {
      await createSprint(projectId, payload);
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
      await deleteSprint(id);
      setError(null);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function runSprintAction(action: () => Promise<unknown>) {
    if (busy) {
      return;
    }
    setBusy(true);
    try {
      await action();
      setError(null);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function handleStart(id: string) {
    return runSprintAction(() => startSprint(id));
  }

  function handleComplete(id: string) {
    // Unfinished tasks move to the picked planned sprint, or back to the backlog.
    return runSprintAction(() => completeSprint(id, moveTarget || null));
  }

  return (
    <div>
      <PageHeader title="Sprints" />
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
      {items.length === 0 && !error && <EmptyState message="No sprints yet." />}
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <strong>{item.name}</strong> {describeItem(FIELDS, item as unknown as Record<string, unknown>)}{' '}
            <button type="button" onClick={() => setOpenSprintId(item.id === openSprintId ? null : item.id)}>
              {item.id === openSprintId ? 'Hide tasks' : 'View tasks'}
            </button>{' '}
            {canModify(item) && (
              <>
                {item.status === 'PLANNED' && (
                  <button type="button" disabled={busy} onClick={() => handleStart(item.id)}>
                    Start
                  </button>
                )}
                {item.status === 'ACTIVE' && (
                  <button type="button" disabled={busy} onClick={() => handleComplete(item.id)}>
                    Complete
                  </button>
                )}
                <button type="button" onClick={() => handleDelete(item.id)}>
                  Delete
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
      {openSprintId && (
        <section>
          <h2>
            Progress{' '}
            {progress ? `${progress.done} / ${progress.total}` : '…'}
          </h2>
          {progress && progress.total > 0 && (
            <p>{Math.round((progress.done / progress.total) * 100)}% done</p>
          )}
          <label>
            Unfinished tasks move to{' '}
            <select value={moveTarget} onChange={(event) => setMoveTarget(event.target.value)}>
              <option value="">Backlog</option>
              {items
                .filter((option) => option.id !== openSprintId && option.status === 'PLANNED')
                .map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
            </select>
          </label>
          {tasksByStatus &&
            TASK_STATUS_OPTIONS.map(([status, label]) => (
              <div key={status}>
                <h3>
                  {label} ({tasksByStatus[status].length})
                </h3>
                {tasksByStatus[status].length === 0 ? (
                  <EmptyState message="No tasks in this status." />
                ) : (
                  <ul>
                    {tasksByStatus[status].map((task) => (
                      <li key={task.id}>{task.title}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
        </section>
      )}
      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
    </div>
  );
}
