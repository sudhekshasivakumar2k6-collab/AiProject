import dotenv from 'dotenv';
import app from './app.js';
import { localStore } from './config/db.js';
import { seedDatabase } from './db/seed.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

// Auto-seed if data store is empty
if (localStore.tables.users.length === 0) {
  seedDatabase().then(() => {
    startServer();
  });
} else {
  startServer();
}

function startServer() {
  app.listen(PORT, () => {
    console.log(`🚀 HRMS Server listening on http://localhost:${PORT}`);
    console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}
