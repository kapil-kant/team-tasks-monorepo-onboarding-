import 'dotenv/config';
import { app } from './app';

const port = Number(process.env.PORT ?? 3001);

app.listen(port, () => {
  console.log(`Team Tasks API on port ${port}`);
});
