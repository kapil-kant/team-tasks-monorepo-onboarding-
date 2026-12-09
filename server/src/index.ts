import 'dotenv/config';
import { app } from './app';
import { env } from './config/env';

app.listen(env.port, () => {
  console.log(`Team Tasks API on port ${env.port}`);
});
