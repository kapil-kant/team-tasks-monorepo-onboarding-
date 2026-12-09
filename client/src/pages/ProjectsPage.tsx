import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { createProject, fetchProjects } from '../api/projects';
import { Project } from '../types';

export function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState('');

  useEffect(() => {
    fetchProjects().then(setProjects);
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const project = await createProject(name);
    setProjects([project, ...projects]);
    setName('');
  }

  return (
    <div>
      <h1>Projects</h1>
      <form onSubmit={handleSubmit}>
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Project name" />
        <button type="submit">Add</button>
      </form>
      <ul>
        {projects.map((project) => (
          <li key={project.id}>
            <Link to={`/projects/${project.id}`}>{project.name}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
