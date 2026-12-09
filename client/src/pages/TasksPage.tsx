import { FormEvent, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchProject } from '../api/projects';
import { createTask, fetchTasks, updateTaskStatus } from '../api/tasks';
import { TaskRow } from '../components/TaskRow';
import { Project, Task, TaskStatus } from '../types';

export function TasksPage() {
  const { projectId = '' } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    fetchProject(projectId).then(setProject);
    fetchTasks(projectId).then(setTasks);
  }, [projectId]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const task = await createTask(projectId, title, dueDate || undefined);
    setTasks([...tasks, task]);
    setTitle('');
    setDueDate('');
  }

  async function handleStatusChange(taskId: string, status: TaskStatus) {
    const updated = await updateTaskStatus(taskId, status);
    setTasks(tasks.map((task) => (task.id === updated.id ? updated : task)));
  }

  return (
    <div>
      <h1>{project?.name ?? 'Project'}</h1>
      <form onSubmit={handleSubmit}>
        <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Task title" />
        <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
        <button type="submit">Add</button>
      </form>
      <ul>
        {tasks.map((task) => (
          <TaskRow key={task.id} task={task} onStatusChange={handleStatusChange} />
        ))}
      </ul>
    </div>
  );
}
