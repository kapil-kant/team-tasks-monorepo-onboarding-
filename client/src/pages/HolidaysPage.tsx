import { FormEvent, useEffect, useState } from 'react';
import { createHoliday, deleteHoliday, fetchHolidays } from '../api/holidays';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { Pagination } from '../components/common/Pagination';
import { useAuth } from '../hooks/useAuth';
import { Holiday } from '../types';
import { errorMessage } from '../utils/errors';

export function HolidaysPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [year, setYear] = useState(new Date().getFullYear());
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchHolidays(year, page)
      .then((result) => {
        setHolidays(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [year, page]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      await createHoliday(name, date);
      setName('');
      setDate('');
      setError(null);
      setPage(1);
      setYear(new Date(date).getFullYear());
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteHoliday(id);
      setHolidays((current) => current.filter((holiday) => holiday.id !== id));
      setTotal((current) => current - 1);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div>
      <h1>Holidays</h1>
      <label>
        Year{' '}
        <input
          type="number"
          value={year}
          onChange={(event) => {
            setYear(Number(event.target.value));
            setPage(1);
          }}
        />
      </label>
      {isAdmin && (
        <form onSubmit={handleSubmit}>
          <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Holiday name" />
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          <button type="submit">Add</button>
        </form>
      )}
      <ErrorMessage message={error} />
      <ul>
        {holidays.map((holiday) => (
          <li key={holiday.id}>
            {new Date(holiday.date).toLocaleDateString()} — {holiday.name}{' '}
            {isAdmin && (
              <button type="button" onClick={() => handleDelete(holiday.id)}>
                Delete
              </button>
            )}
          </li>
        ))}
      </ul>
      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
    </div>
  );
}
