import { FormEvent, useEffect, useState } from 'react';
import { createDepartment, deleteDepartment, fetchDepartments } from '../api/departments';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { Pagination } from '../components/common/Pagination';
import { Department } from '../types';
import { errorMessage } from '../utils/errors';

export function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDepartments(page)
      .then((result) => {
        setDepartments(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [page]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      const department = await createDepartment(name);
      setDepartments((current) => [...current, department]);
      setTotal((current) => current + 1);
      setName('');
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteDepartment(id);
      setDepartments((current) => current.filter((department) => department.id !== id));
      setTotal((current) => current - 1);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div>
      <h1>Departments</h1>
      <form onSubmit={handleSubmit}>
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Department name" />
        <button type="submit">Add</button>
      </form>
      <ErrorMessage message={error} />
      <ul>
        {departments.map((department) => (
          <li key={department.id}>
            {department.name} <button type="button" onClick={() => handleDelete(department.id)}>Delete</button>
          </li>
        ))}
      </ul>
      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
    </div>
  );
}
