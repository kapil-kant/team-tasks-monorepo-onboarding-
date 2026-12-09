import { Task, TaskStatus } from '../types';

const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: 'To do',
  IN_PROGRESS: 'In progress',
  DONE: 'Done',
};

interface TaskRowProps {
  task: Task;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

export function TaskRow({ task, onStatusChange }: TaskRowProps) {
  return (
    <li>
      <span>{task.title}</span>
      {task.dueDate && <span> — due {new Date(task.dueDate).toLocaleDateString()}</span>}
      <select value={task.status} onChange={(event) => onStatusChange(task.id, event.target.value as TaskStatus)}>
        {Object.entries(STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </li>
  );
}
