import { FormEvent, useEffect, useState } from 'react';
import { createComment, fetchComments } from '../api/comments';
import { Comment } from '../types';
import { errorMessage } from '../utils/errors';
import { ErrorMessage } from './common/ErrorMessage';

export function CommentList({ taskId }: { taskId: string }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [body, setBody] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchComments(taskId)
      .then((result) => setComments(result.data))
      .catch((err) => setError(errorMessage(err)));
  }, [taskId]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      const comment = await createComment(taskId, body);
      setComments((current) => [...current, comment]);
      setBody('');
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div>
      <h3>Comments</h3>
      <ul>
        {comments.map((comment) => (
          <li key={comment.id}>{comment.body}</li>
        ))}
      </ul>
      <form onSubmit={handleSubmit}>
        <input value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write a comment" />
        <button type="submit">Send</button>
      </form>
      <ErrorMessage message={error} />
    </div>
  );
}
