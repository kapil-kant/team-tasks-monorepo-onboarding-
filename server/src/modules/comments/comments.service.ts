import { Comment } from '@prisma/client';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { getTask } from '../tasks/tasks.service';
import { CreateCommentInput, ListCommentsQuery } from './comments.schema';

export async function listComments(taskId: string, query: ListCommentsQuery): Promise<PaginatedResult<Comment>> {
  await getTask(taskId);
  return paginate<Comment>(prisma.comment, { where: { taskId }, orderBy: { createdAt: 'asc' } }, query.page, query.pageSize);
}

export async function createComment(taskId: string, authorId: string, input: CreateCommentInput): Promise<Comment> {
  await getTask(taskId);
  return prisma.comment.create({ data: { taskId, authorId, body: input.body } });
}
