import { useEffect, useState } from 'react';
import { fetchFollowedTasks } from '../api/tasks';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { PageHeader } from '../components/common/PageHeader';
import { Pagination } from '../components/common/Pagination';
import { Task, TaskStatus } from '../types';
import { errorMessage } from '../utils/errors';

const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: 'To do',
  IN_PROGRESS: 'In progress',
  DONE: 'Done',
};

export function FollowedTasksPage() {
  const [items, setItems] = useState<Task[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchFollowedTasks(page)
      .then((result) => {
        setItems(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [page]);

  return (
    <div>
      <PageHeader title="Followed tasks" />
      <ErrorMessage message={error} />
      {items.length === 0 && !error && <EmptyState message="You are not following any tasks yet." />}
      <ul>
        {items.map((task) => (
          <li key={task.id}>
            <span>{task.title}</span> — {STATUS_LABELS[task.status]}
          </li>
        ))}
      </ul>
      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
    </div>
  );
}
