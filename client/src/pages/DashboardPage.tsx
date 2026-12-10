import { useEffect, useState } from 'react';
import { fetchDashboardSummary } from '../api/dashboard';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { useAuth } from '../hooks/useAuth';
import { DashboardSummary } from '../types';
import { errorMessage } from '../utils/errors';

export function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardSummary()
      .then(setSummary)
      .catch((err) => setError(errorMessage(err)));
  }, []);

  if (!summary) {
    return error ? <ErrorMessage message={error} /> : <p>Loading…</p>;
  }

  return (
    <div>
      <h1>Dashboard</h1>
      <ul>
        <li>Projects: {summary.projects}</li>
        <li>To do: {summary.tasksByStatus.TODO}</li>
        <li>In progress: {summary.tasksByStatus.IN_PROGRESS}</li>
        <li>Done: {summary.tasksByStatus.DONE}</li>
        <li>Overdue: {summary.overdueTasks}</li>
        <li>My open tasks: {summary.myOpenTasks}</li>
        {user?.role === 'ADMIN' && <li>Pending leave requests: {summary.pendingLeaveRequests}</li>}
      </ul>
      <h2>On leave today</h2>
      {summary.onLeaveToday.length === 0 ? (
        <p>Nobody is on leave today.</p>
      ) : (
        <ul>
          {summary.onLeaveToday.map((person) => (
            <li key={person.userId}>
              {person.name} ({person.type})
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
