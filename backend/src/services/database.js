import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '../../innovat-epam.db');
const schemaPath = path.join(__dirname, '../migrations/init.sql');

let db = null;

/**
 * Initialize database with schema
 * Reads init.sql and executes schema creation
 */
export async function initializeDatabase() {
  try {
    // Open database connection
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    });

    // Enable foreign keys
    await db.exec('PRAGMA foreign_keys = ON');

    // Read schema from init.sql
    const schema = fs.readFileSync(schemaPath, 'utf-8');

    // Execute schema initialization
    await db.exec(schema);

    console.log('✅ Database initialized successfully at:', dbPath);
    return db;
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
}

/**
 * Get the current database connection
 */
export function getDatabase() {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return db;
}

/**
 * Execute a query and return single result
 */
export async function queryOne(sql, params = []) {
  const database = getDatabase();
  return database.get(sql, params);
}

/**
 * Execute a query and return all results
 */
export async function queryAll(sql, params = []) {
  const database = getDatabase();
  return database.all(sql, params);
}

/**
 * Execute an insert/update/delete query
 */
export async function execute(sql, params = []) {
  const database = getDatabase();
  return database.run(sql, params);
}

/**
 * Close database connection
 */
export async function closeDatabase() {
  if (db) {
    await db.close();
    console.log('✅ Database connection closed');
    db = null;
  }
}

// Export shorthand aliases for convenience
export const get = queryOne;
export const all = queryAll;
export const run = execute;

export default {
  initializeDatabase,
  getDatabase,
  queryOne,
  queryAll,
  execute,
  closeDatabase,
  get,
  all,
  run,
};
