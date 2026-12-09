import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { createProject, fetchProjects } from '../api/projects';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { Pagination } from '../components/common/Pagination';
import { PROJECT_SECTIONS } from '../constants/projectSections';
import { useAuth } from '../hooks/useAuth';
import { Project } from '../types';
import { errorMessage } from '../utils/errors';

export function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProjects(page)
      .then((result) => {
        setProjects(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [page]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      const project = await createProject(name);
      setProjects((current) => [project, ...current]);
      setTotal((current) => current + 1);
      setName('');
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div>
      <h1>Projects</h1>
      {user?.role === 'ADMIN' && (
        <form onSubmit={handleSubmit}>
          <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Project name" />
          <button type="submit">Add</button>
        </form>
      )}
      <ErrorMessage message={error} />
      <ul>
        {projects.map((project) => (
          <li key={project.id}>
            <Link to={`/projects/${project.id}`}>{project.name}</Link>{' '}
            {PROJECT_SECTIONS.map((section) => (
              <Link key={section.path} to={`/projects/${project.id}/${section.path}`}>
                {section.label}{' '}
              </Link>
            ))}
          </li>
        ))}
      </ul>
      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
    </div>
  );
}
