
'use strict';

const store = require('./server/db');
const auth = require('./server/auth');
const cfg = require('./server/config');

try {
  const email = String(cfg.admin.email || '').trim().toLowerCase();
  const password = String(cfg.admin.password || '');
  const name = String(cfg.admin.name || 'Administrator');

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL or ADMIN_PASSWORD is empty in .env');
  }

  const existing = store.get(
    'SELECT id, role FROM users WHERE email = ?',
    email
  );

  if (existing) {
    if (existing.role !== 'admin') {
      throw new Error('This email already belongs to a non-admin account.');
    }

    store.run(
      'INSERT OR IGNORE INTO admins (user_id) VALUES (?)',
      existing.id
    );

    console.log('Admin account already exists:', email);
  } else {
    store.tx(() => {
      const result = store.run(
        `INSERT INTO users
         (role, full_name, email, phone, password_hash, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        'admin',
        name,
        email,
        null,
        auth.hashPassword(password),
        Date.now()
      );

      store.run(
        'INSERT INTO admins (user_id) VALUES (?)',
        Number(result.lastInsertRowid)
      );
    });

    console.log('Admin account created:', email);
  }
} catch (error) {
  console.error('Admin creation failed:', error.message);
  process.exitCode = 1;
} finally {
  store.db.close();
}
