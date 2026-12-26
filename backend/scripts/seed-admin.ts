import bcrypt from 'bcryptjs';
import { closePool, execute, initPool, insertReturningId, query } from '../src/config/db';

async function main(): Promise<void> {
  const email = (process.argv[2] ?? 'admin@srokkhmer.com').trim().toLowerCase();
  const password = process.argv[3] ?? '';
  if (password.length < 12) {
    throw new Error('Usage: npm run seed:admin -- email "password of 12+ characters" "Name"');
  }
  const name = process.argv[4] ?? 'Srok Khmer Admin';

  await initPool();

  const existing = await query<{ id: number }>('SELECT id FROM users WHERE email = :email', {
    email,
  });

  if (existing[0]) {
    await execute(`UPDATE users SET role = 'admin' WHERE email = :email`, { email });
    console.log(`[seed] Existing user promoted to admin: ${email}`);
  } else {
    const passwordHash = await bcrypt.hash(password, 10);
    await insertReturningId(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES (:name, :email, :passwordHash, 'admin')
       RETURNING id INTO :id`,
      { name, email, passwordHash },
    );
    console.log(`[seed] Admin user created: ${email}`);
  }

  console.log(`[seed] Password: ${password}`);
  await closePool();
}

main().catch(async (error) => {
  console.error('[seed] Failed to create admin user:', error);
  await closePool().catch(() => undefined);
  process.exit(1);
});