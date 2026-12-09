import { Label, Task, TaskStatus, User } from '../types';

const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: 'To do',
  IN_PROGRESS: 'In progress',
  DONE: 'Done',
};

export const TASK_STATUS_OPTIONS = Object.entries(STATUS_LABELS) as [TaskStatus, string][];

interface TaskRowProps {
  task: Task;
  users: User[];
  labels: Label[];
  canAssign: boolean;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onAssign: (taskId: string, assigneeId: string | null) => void;
  onOpenComments: (taskId: string) => void;
  onAddLabel: (taskId: string, labelId: string) => void;
  onRemoveLabel: (taskId: string, labelId: string) => void;
}

export function TaskRow({
  task,
  users,
  labels,
  canAssign,
  onStatusChange,
  onAssign,
  onOpenComments,
  onAddLabel,
  onRemoveLabel,
}: TaskRowProps) {
  const assignee = users.find((user) => user.id === task.assigneeId);
  const taskLabelIds = new Set(task.labels.map((label) => label.id));
  const availableLabels = labels.filter((label) => !taskLabelIds.has(label.id));
  return (
    <li>
      <span>{task.title}</span>
      {task.dueDate && <span> — due {new Date(task.dueDate).toLocaleDateString()}</span>}
      {task.labels.map((label) => (
        <span key={label.id} style={{ backgroundColor: label.colour }}>
          {label.name}
          <button type="button" onClick={() => onRemoveLabel(task.id, label.id)} aria-label={`Remove ${label.name}`}>
            ×
          </button>
        </span>
      ))}
      <select value="" onChange={(event) => event.target.value && onAddLabel(task.id, event.target.value)}>
        <option value="">Add label…</option>
        {availableLabels.map((label) => (
          <option key={label.id} value={label.id}>
            {label.name}
          </option>
        ))}
      </select>
      <select value={task.status} onChange={(event) => onStatusChange(task.id, event.target.value as TaskStatus)}>
        {TASK_STATUS_OPTIONS.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      {canAssign ? (
        <select value={task.assigneeId ?? ''} onChange={(event) => onAssign(task.id, event.target.value || null)}>
          <option value="">Unassigned</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>
      ) : (
        <span> {assignee ? assignee.name : 'Unassigned'}</span>
      )}
      <button type="button" onClick={() => onOpenComments(task.id)}>
        Comments
      </button>
    </li>
  );
}
