import cors from 'cors';
import express from 'express';
import { errorHandler } from './common/middleware/errorHandler';
import { projectsRouter } from './modules/projects/projects.router';
import { tasksRouter } from './modules/tasks/tasks.router';

export const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/projects', projectsRouter);
app.use('/api', tasksRouter);

app.use(errorHandler);
