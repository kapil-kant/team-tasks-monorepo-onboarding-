import { FormEvent, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchProject } from '../api/projects';
import { addLabelToTask, createLabel, deleteLabel, fetchLabels, removeLabelFromTask } from '../api/labels';
import { assignTask, createTask, fetchTasks, updateTaskStatus } from '../api/tasks';
import { fetchUsers } from '../api/users';
import { CommentList } from '../components/CommentList';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { Pagination } from '../components/common/Pagination';
import { TASK_STATUS_OPTIONS, TaskRow } from '../components/TaskRow';
import { useAuth } from '../hooks/useAuth';
import { Label, Project, Task, TaskStatus, User } from '../types';
import { errorMessage } from '../utils/errors';

export function TasksPage() {
  const { projectId = '' } = useParams();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [labels, setLabels] = useState<Label[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('');
  const [labelFilter, setLabelFilter] = useState('');
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [labelName, setLabelName] = useState('');
  const [labelColour, setLabelColour] = useState('#888888');
  const [openTaskId, setOpenTaskId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProject(projectId)
      .then(setProject)
      .catch((err) => setError(errorMessage(err)));
  }, [projectId]);

  useEffect(() => {
    if (!isAdmin) {
      return;
    }
    fetchUsers()
      .then((result) => setUsers(result.data))
      .catch((err) => setError(errorMessage(err)));
  }, [isAdmin]);

  useEffect(() => {
    fetchLabels()
      .then((result) => setLabels(result.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  useEffect(() => {
    fetchTasks(projectId, { page, status: statusFilter || undefined, labelId: labelFilter || undefined })
      .then((result) => {
        setTasks(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [projectId, page, statusFilter, labelFilter]);

  function replaceTask(updated: Task) {
    setTasks((current) => current.map((task) => (task.id === updated.id ? updated : task)));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      const task = await createTask(projectId, title, dueDate || undefined);
      setTasks((current) => [...current, task]);
      setTotal((current) => current + 1);
      setTitle('');
      setDueDate('');
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleStatusChange(taskId: string, status: TaskStatus) {
    try {
      replaceTask(await updateTaskStatus(taskId, status));
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleAssign(taskId: string, assigneeId: string | null) {
    try {
      replaceTask(await assignTask(taskId, assigneeId));
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div>
      <h1>{project?.name ?? 'Project'}</h1>
      <form onSubmit={handleSubmit}>
        <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Task title" />
        <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
        <button type="submit">Add</button>
      </form>
      <label>
        Status{' '}
        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value as TaskStatus | '');
            setPage(1);
          }}
        >
          <option value="">All</option>
          {TASK_STATUS_OPTIONS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <ErrorMessage message={error} />
      <ul>
        {tasks.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            users={users}
            canAssign={isAdmin}
            onStatusChange={handleStatusChange}
            onAssign={handleAssign}
            onOpenComments={setOpenTaskId}
          />
        ))}
      </ul>
      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
      {openTaskId && <CommentList taskId={openTaskId} />}
    </div>
  );
}
