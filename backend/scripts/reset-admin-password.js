import bcryptjs from 'bcryptjs';
import { initializeDatabase } from '../src/services/database.js';

const email = process.argv[2] || 'admin@example.com';
const newPassword = process.argv[3] || 'Admin1234!';

const db = await initializeDatabase();
const hash = await bcryptjs.hash(newPassword, 10);
const result = await db.run('UPDATE users SET password = ? WHERE email = ?', [hash, email]);

if (result.changes === 0) {
  console.error(`❌ No user found with email: ${email}`);
  process.exit(1);
}
console.log(`✅ Password reset for ${email}`);
console.log(`   New password: ${newPassword}`);
process.exit(0);
