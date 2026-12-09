import { FormEvent, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchProject } from '../api/projects';
import { addLabelToTask, createLabel, deleteLabel, fetchLabels, removeLabelFromTask } from '../api/labels';
import { assignTask, createTask, fetchTasks, updateTaskStatus } from '../api/tasks';import { fetchUsers } from '../api/users';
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

  async function handleCreateLabel(event: FormEvent) {
    event.preventDefault();
    try {
      const label = await createLabel(labelName, labelColour);
      setLabels((current) => [...current, label]);
      setLabelName('');
      setLabelColour('#888888');
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleDeleteLabel(labelId: string) {
    try {
      await deleteLabel(labelId);
      setLabels((current) => current.filter((label) => label.id !== labelId));
      if (labelFilter === labelId) {
        setLabelFilter('');
        setPage(1);
      }
      setTasks((current) =>
        current.map((task) => ({ ...task, labels: task.labels.filter((label) => label.id !== labelId) })),
      );
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleAddLabel(taskId: string, labelId: string) {
    try {
      const label = await addLabelToTask(taskId, labelId);
      setTasks((current) =>
        current.map((task) =>
          task.id === taskId && !task.labels.some((existing) => existing.id === label.id)
            ? { ...task, labels: [...task.labels, label] }
            : task,
        ),
      );
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleRemoveLabel(taskId: string, labelId: string) {
    try {
      await removeLabelFromTask(taskId, labelId);
      setTasks((current) =>
        current.map((task) =>
          task.id === taskId ? { ...task, labels: task.labels.filter((label) => label.id !== labelId) } : task,
        ),
      );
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
      {isAdmin && (
        <form onSubmit={handleCreateLabel}>
          <input value={labelName} onChange={(event) => setLabelName(event.target.value)} placeholder="Label name" />
          <input type="color" value={labelColour} onChange={(event) => setLabelColour(event.target.value)} />
          <button type="submit">Add label</button>
          {labels.map((label) => (
            <span key={label.id}>
              {label.name} <button type="button" onClick={() => handleDeleteLabel(label.id)}>Delete</button>
            </span>
          ))}
        </form>
      )}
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
      <label>
        Label{' '}
        <select
          value={labelFilter}
          onChange={(event) => {
            setLabelFilter(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All</option>
          {labels.map((label) => (
            <option key={label.id} value={label.id}>
              {label.name}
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
            labels={labels}
            canAssign={isAdmin}
            onStatusChange={handleStatusChange}
            onAssign={handleAssign}
            onOpenComments={setOpenTaskId}
            onAddLabel={handleAddLabel}
            onRemoveLabel={handleRemoveLabel}
          />
        ))}
      </ul>
      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
      {openTaskId && <CommentList taskId={openTaskId} />}
    </div>
  );
}
