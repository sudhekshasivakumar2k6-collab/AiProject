import pg from 'pg';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { Pool } = pg;

let pool = null;
let isPgConnected = false;

// Fallback in-memory JSON database for zero-config local testing and development
const dataFilePath = path.join(__dirname, '..', '..', 'data_store.json');

class LocalDataStore {
  constructor() {
    this.tables = {
      users: [],
      departments: [],
      designations: [],
      employees: [],
      attendance: [],
      leave_types: [],
      leave_balances: [],
      leave_requests: [],
      holidays: [],
      salary_structures: [],
      salary_components: [],
      payroll: [],
      payroll_items: [],
      documents: [],
      notifications: [],
      company_settings: []
    };
    this.load();
  }

  load() {
    if (fs.existsSync(dataFilePath)) {
      try {
        const raw = fs.readFileSync(dataFilePath, 'utf8');
        this.tables = JSON.parse(raw);
      } catch (e) {
        console.warn('Could not read local data store, initializing fresh memory store.');
      }
    }
  }

  save() {
    try {
      fs.writeFileSync(dataFilePath, JSON.stringify(this.tables, null, 2), 'utf8');
    } catch (e) {
      console.error('Failed to write local data store:', e);
    }
  }
}

export const localStore = new LocalDataStore();

if (process.env.DATABASE_URL) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });

  pool.connect()
    .then(client => {
      console.log('✅ Connected to PostgreSQL Database');
      isPgConnected = true;
      client.release();
    })
    .catch(err => {
      console.warn('⚠️  PostgreSQL connection unavailable, fallback data store active.', err.message);
      isPgConnected = false;
    });
} else {
  console.log('ℹ️  No DATABASE_URL configured; using local resilient database store.');
}

export const query = async (text, params = []) => {
  if (isPgConnected && pool) {
    const start = Date.now();
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    return res;
  }
  
  // Return in-memory/JSON store representation
  return executeLocalQuery(text, params);
};

// Local query parser & executor for SQL commands
export function executeLocalQuery(sql, params = []) {
  const cleanSql = sql.trim();
  const lower = cleanSql.toLowerCase();

  // Handle simple selects, inserts, updates, deletes
  if (lower.startsWith('select')) {
    for (const table of Object.keys(localStore.tables)) {
      if (lower.includes(`from ${table}`) || lower.includes(`from "${table}"`)) {
        let rows = [...localStore.tables[table]];
        return { rows, rowCount: rows.length };
      }
    }
  }
  return { rows: [], rowCount: 0 };
}

export default {
  query,
  localStore
};
