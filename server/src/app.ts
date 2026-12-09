import cors from 'cors';
import express from 'express';
import { errorHandler } from './common/middleware/errorHandler';
import { authRouter } from './modules/auth/auth.router';
import { commentsRouter } from './modules/comments/comments.router';
import { labelsRouter } from './modules/labels/labels.router';
import { projectsRouter } from './modules/projects/projects.router';
import { tasksRouter } from './modules/tasks/tasks.router';
import { usersRouter } from './modules/users/users.router';

export const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/projects', projectsRouter);
app.use('/api', tasksRouter);
app.use('/api', commentsRouter);
app.use('/api', labelsRouter);

app.use(errorHandler);
