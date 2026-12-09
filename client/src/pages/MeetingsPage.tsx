import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  createMeeting,
  deleteMeeting,
  fetchMeetingDetail,
  fetchMeetings,
  inviteAttendee,
  removeAttendee,
  setRsvp,
} from '../api/meetings';
import { fetchUserDirectory } from '../api/users';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { PageHeader } from '../components/common/PageHeader';
import { Pagination } from '../components/common/Pagination';
import { ResourceForm } from '../components/common/ResourceForm';
import { useAuth } from '../hooks/useAuth';
import { Meeting, MeetingDetail, RsvpAnswer, User } from '../types';
import { errorMessage } from '../utils/errors';
import { describeItem, FieldDef } from '../utils/formValues';

const FIELDS: FieldDef[] = [
  { name: 'title', label: 'Title', kind: 'text', required: true, max: 200 },
  { name: 'scheduledAt', label: 'Scheduled at', kind: 'datetime', required: true },
  { name: 'durationMinutes', label: 'Duration (minutes)', kind: 'number', required: true, min: 15, max: 480 },
  { name: 'notes', label: 'Notes', kind: 'textarea', max: 2000 },
  { name: 'place', label: 'Place', kind: 'text', max: 200 },
];

const ANSWERS: RsvpAnswer[] = ['YES', 'NO', 'MAYBE'];

// Past meetings are frozen: no invite, remove or RSVP controls.
function hasStarted(meeting: Meeting): boolean {
  return new Date(meeting.scheduledAt).getTime() + meeting.durationMinutes * 60_000 <= Date.now();
}

export function MeetingsPage() {
  const { projectId = '' } = useParams();
  const { user } = useAuth();
  const [items, setItems] = useState<Meeting[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [detail, setDetail] = useState<MeetingDetail | null>(null);
  const [directory, setDirectory] = useState<User[]>([]);
  const [inviteeId, setInviteeId] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchMeetings(projectId, page)
      .then((result) => {
        setItems(result.data);
        setPageSize(result.pageSize);
        setTotal(result.total);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [projectId, page, reloadKey]);

  useEffect(() => {
    fetchUserDirectory()
      .then((result) => setDirectory(result.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  async function handleCreate(payload: Record<string, unknown>) {
    try {
      await createMeeting(projectId, payload);
      setError(null);
      setPage(1);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
      throw err;
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteMeeting(id);
      setError(null);
      setReloadKey((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleSelect(id: string) {
    try {
      setDetail(await fetchMeetingDetail(id));
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  // The busy flag keeps one press to one request and reloads the detail afterwards.
  async function runAttendeeAction(action: () => Promise<unknown>) {
    if (busy) {
      return;
    }
    setBusy(true);
    try {
      await action();
      setError(null);
      if (detail) {
        setDetail(await fetchMeetingDetail(detail.id));
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const canModify = detail !== null && (user?.role === 'ADMIN' || detail.createdById === user?.id);
  const myInvitation = detail?.invitations.find((invitation) => invitation.userId === user?.id);

  return (
    <div>
      <PageHeader title="Meetings" />
      <ResourceForm fields={FIELDS} submitLabel="Add" onSubmit={handleCreate} />
      <ErrorMessage message={error} />
      {items.length === 0 && !error && <EmptyState message="No meetings yet." />}
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <strong>{item.title}</strong> {describeItem(FIELDS, item as unknown as Record<string, unknown>)}{' '}
            <button type="button" onClick={() => handleSelect(item.id)}>
              Details
            </button>{' '}
            {user?.role === 'ADMIN' || item.createdById === user?.id && (
              <button type="button" onClick={() => handleDelete(item.id)}>
                Delete
              </button>
            )}
          </li>
        ))}
      </ul>
      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
      {detail && (
        <section>
          <h2>{detail.title}</h2>
          <p>
            {new Date(detail.scheduledAt).toLocaleString()} for {detail.durationMinutes} minutes
            {detail.place ? ` in ${detail.place}` : ''}
          </p>
          <p>
            Yes: {detail.counts.yes} · No: {detail.counts.no} · Maybe: {detail.counts.maybe} · No answer:{' '}
            {detail.counts.noAnswer}
          </p>
          <ul>
            {detail.invitations.map((invitation) => (
              <li key={invitation.id}>
                {invitation.user.name} ({invitation.user.email}): {invitation.answer ?? 'no answer'}{' '}
                {canModify && !hasStarted(detail) && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => runAttendeeAction(() => removeAttendee(detail.id, invitation.userId))}
                  >
                    Remove
                  </button>
                )}
              </li>
            ))}
          </ul>
          {canModify && !hasStarted(detail) && (
            <div>
              <select value={inviteeId} onChange={(event) => setInviteeId(event.target.value)}>
                <option value="">Choose a user</option>
                {directory
                  .filter((candidate) => !detail.invitations.some((invitation) => invitation.userId === candidate.id))
                  .map((candidate) => (
                    <option key={candidate.id} value={candidate.id}>
                      {candidate.name}
                    </option>
                  ))}
              </select>{' '}
              <button
                type="button"
                disabled={busy || inviteeId === ''}
                onClick={() =>
                  runAttendeeAction(async () => {
                    await inviteAttendee(detail.id, inviteeId);
                    setInviteeId('');
                  })
                }
              >
                Invite
              </button>
            </div>
          )}
          {myInvitation && !hasStarted(detail) && (
            <div>
              {ANSWERS.map((answer) => (
                <button
                  key={answer}
                  type="button"
                  disabled={busy}
                  onClick={() => runAttendeeAction(() => setRsvp(detail.id, answer))}
                >
                  {answer}
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
