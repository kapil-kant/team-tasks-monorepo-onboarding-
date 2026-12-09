import cors from 'cors';
import express from 'express';
import { errorHandler } from './common/middleware/errorHandler';
import { authRouter } from './modules/auth/auth.router';
import { commentsRouter } from './modules/comments/comments.router';
import { dashboardRouter } from './modules/dashboard/dashboard.router';
import { departmentsRouter } from './modules/departments/departments.router';
import { designationsRouter } from './modules/designations/designations.router';
import { healthRouter } from './modules/health/health.router';
import { holidaysRouter } from './modules/holidays/holidays.router';
import { notificationsRouter } from './modules/notifications/notifications.router';
import { projectsRouter } from './modules/projects/projects.router';
import { tasksRouter } from './modules/tasks/tasks.router';
import { usersRouter } from './modules/users/users.router';

export const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/departments', departmentsRouter);
app.use('/api/designations', designationsRouter);
app.use('/api/holidays', holidaysRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api', tasksRouter);
app.use('/api', commentsRouter);

app.use(errorHandler);
