/**
 * Admin Bootstrap Script
 *
 * Usage:
 *   # Create a default admin (admin@example.com / Admin1234!)
 *   node scripts/seed-admin.js
 *
 *   # Promote an existing user to admin
 *   node scripts/seed-admin.js promote user@example.com
 *
 *   # Create a custom admin account
 *   node scripts/seed-admin.js create admin@yourcompany.com MyPassword123!
 */

import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import bcryptjs from 'bcryptjs';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../innovat-epam.db');
const schemaPath = path.resolve(__dirname, '../src/migrations/init.sql');

async function openDb() {
  const db = await open({ filename: dbPath, driver: sqlite3.Database });
  await db.exec('PRAGMA foreign_keys = ON');
  // Ensure schema exists
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  await db.exec(schema);
  return db;
}

async function promoteUser(email) {
  const db = await openDb();
  const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
  if (!user) {
    console.error(`❌ No user found with email: ${email}`);
    await db.close();
    process.exit(1);
  }
  if (user.role === 'admin') {
    console.log(`ℹ️  User "${email}" is already an admin.`);
    await db.close();
    return;
  }
  await db.run('UPDATE users SET role = ? WHERE email = ?', ['admin', email]);
  console.log(`✅ User "${email}" has been promoted to admin.`);
  await db.close();
}

async function createAdmin(email, password) {
  const db = await openDb();
  const existing = await db.get('SELECT * FROM users WHERE email = ?', [email]);

  const hashed = await bcryptjs.hash(password, 10);
  if (existing) {
    // Always update role AND password so seed is idempotent and reliable
    await db.run('UPDATE users SET role = ?, password = ? WHERE email = ?', ['admin', hashed, email]);
    console.log(`✅ Admin "${email}" updated (role=admin, password reset).`);
    await db.close();
    return;
  }

  await db.run(
    'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
    [email, hashed, 'admin']
  );
  console.log(`✅ Admin account created: ${email}`);
  await db.close();
}

// ── Entry point ──────────────────────────────────────────────────────────────
const [, , command, arg1, arg2] = process.argv;

if (command === 'promote') {
  if (!arg1) {
    console.error('Usage: node scripts/seed-admin.js promote <email>');
    process.exit(1);
  }
  await promoteUser(arg1);
} else if (command === 'create') {
  if (!arg1 || !arg2) {
    console.error('Usage: node scripts/seed-admin.js create <email> <password>');
    process.exit(1);
  }
  await createAdmin(arg1, arg2);
} else {
  // Default: create a standard dev admin
  await createAdmin('admin@example.com', 'Admin1234!');
  console.log('   Email:    admin@example.com');
  console.log('   Password: Admin1234!');
}
