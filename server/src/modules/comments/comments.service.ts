import { Comment, NotificationType } from '@prisma/client';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { createNotification } from '../notifications/notifications.service';
import { getTask } from '../tasks/tasks.service';
import { CreateCommentInput, ListCommentsQuery } from './comments.schema';

export async function listComments(taskId: string, query: ListCommentsQuery): Promise<PaginatedResult<Comment>> {
  await getTask(taskId);
  return paginate<Comment>(prisma.comment, { where: { taskId }, orderBy: { createdAt: 'asc' } }, query.page, query.pageSize);
}

export async function createComment(taskId: string, authorId: string, input: CreateCommentInput): Promise<Comment> {
  const task = await getTask(taskId);
  const comment = await prisma.comment.create({ data: { taskId, authorId, body: input.body } });
  // A set dedupes the assignee who also follows, so they get exactly one notification.
  const recipientIds = new Set<string>();
  const followers = await prisma.taskFollower.findMany({ where: { taskId }, select: { userId: true } });
  for (const follower of followers) {
    recipientIds.add(follower.userId);
  }
  if (task.assigneeId) {
    recipientIds.add(task.assigneeId);
  }
  recipientIds.delete(authorId);
  for (const userId of recipientIds) {
    await createNotification(userId, NotificationType.COMMENT_ADDED, `New comment on "${task.title}"`);
  }
  return comment;
}
