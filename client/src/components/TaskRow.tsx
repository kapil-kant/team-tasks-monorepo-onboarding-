import { Task, TaskStatus, User } from '../types';

const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: 'To do',
  IN_PROGRESS: 'In progress',
  DONE: 'Done',
};

export const TASK_STATUS_OPTIONS = Object.entries(STATUS_LABELS) as [TaskStatus, string][];

interface TaskRowProps {
  task: Task;
  users: User[];
  canAssign: boolean;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onAssign: (taskId: string, assigneeId: string | null) => void;
  onOpenComments: (taskId: string) => void;
  onToggleFollow: (taskId: string, nextFollowing: boolean) => void;
}

export function TaskRow({
  task,
  users,
  canAssign,
  onStatusChange,
  onAssign,
  onOpenComments,
  onToggleFollow,
}: TaskRowProps) {
  const assignee = users.find((user) => user.id === task.assigneeId);
  return (
    <li>
      <span>{task.title}</span>
      {task.dueDate && <span> — due {new Date(task.dueDate).toLocaleDateString()}</span>}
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
      <span> {task.followerCount} follower(s)</span>
      <button type="button" onClick={() => onToggleFollow(task.id, !task.isFollowing)}>
        {task.isFollowing ? 'Unfollow' : 'Follow'}
      </button>
      <button type="button" onClick={() => onOpenComments(task.id)}>
        Comments
      </button>
    </li>
  );
}
