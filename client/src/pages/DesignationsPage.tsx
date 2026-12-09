import { FormEvent, useEffect, useState } from 'react';
import { createDesignation, deleteDesignation, fetchDesignations } from '../api/designations';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { Pagination } from '../components/common/Pagination';
import { Designation } from '../types';
import { errorMessage } from '../utils/errors';

export function DesignationsPage() {
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [name, setName] = useState('');
  const [level, setLevel] = useState(1);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDesignations(page)
      .then((result) => {
        setDesignations(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [page]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      const designation = await createDesignation(name, level);
      setDesignations((current) => [...current, designation]);
      setTotal((current) => current + 1);
      setName('');
      setLevel(1);
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteDesignation(id);
      setDesignations((current) => current.filter((designation) => designation.id !== id));
      setTotal((current) => current - 1);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div>
      <h1>Designations</h1>
      <form onSubmit={handleSubmit}>
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Designation name" />
        <input type="number" min={1} max={10} value={level} onChange={(event) => setLevel(Number(event.target.value))} />
        <button type="submit">Add</button>
      </form>
      <ErrorMessage message={error} />
      <ul>
        {designations.map((designation) => (
          <li key={designation.id}>
            {designation.name} (level {designation.level}){' '}
            <button type="button" onClick={() => handleDelete(designation.id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
    </div>
  );
}
