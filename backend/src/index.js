import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { processDueRecurring } from './services/recurring.service.js';

async function start() {
  await connectDB();
  const server = app.listen(env.port, () => console.log(`Server on port ${env.port}`));
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${env.port} is already in use.`);
      process.exit(1);
    }
    throw err;
  });
  setInterval(() => processDueRecurring().catch(console.error), 60 * 60 * 1000);
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
