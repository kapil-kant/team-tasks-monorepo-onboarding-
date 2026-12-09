import { useEffect, useState } from 'react';
import { fetchMyMeetings, setRsvp } from '../api/meetings';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { PageHeader } from '../components/common/PageHeader';
import { Pagination } from '../components/common/Pagination';
import { MyMeetingInvitation, RsvpAnswer } from '../types';
import { errorMessage } from '../utils/errors';

const ANSWERS: RsvpAnswer[] = ['YES', 'NO', 'MAYBE'];

// A user can answer until the meeting starts.
function hasStarted(scheduledAt: string): boolean {
  return new Date(scheduledAt).getTime() <= Date.now();
}

export function MyMeetingsPage() {
  const [invitations, setInvitations] = useState<MyMeetingInvitation[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchMyMeetings(page)
      .then((result) => {
        setInvitations(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [page, reloadKey]);

  async function handleRsvp(meetingId: string, answer: RsvpAnswer) {
    if (busy) {
      return;
    }
    setBusy(true);
    try {
      await setRsvp(meetingId, answer);
      setError(null);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader title="My meetings" />
      <ErrorMessage message={error} />
      {invitations.length === 0 && !error && <EmptyState message="You are not invited to any meeting yet." />}
      <ul>
        {invitations.map((invitation) => (
          <li key={invitation.id}>
            <strong>{invitation.meeting.title}</strong>{' '}
            {new Date(invitation.meeting.scheduledAt).toLocaleString()} · {invitation.meeting.durationMinutes} minutes
            {invitation.meeting.place ? ` · ${invitation.meeting.place}` : ''} · Answer:{' '}
            {invitation.answer ?? 'no answer'}{' '}
            {!hasStarted(invitation.meeting.scheduledAt) &&
              ANSWERS.map((answer) => (
                <button
                  key={answer}
                  type="button"
                  disabled={busy}
                  onClick={() => handleRsvp(invitation.meeting.id, answer)}
                >
                  {answer}
                </button>
              ))}
          </li>
        ))}
      </ul>
      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
    </div>
  );
}
