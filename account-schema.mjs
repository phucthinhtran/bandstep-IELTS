function accountTable(name) {
  return `
    CREATE TABLE ${name} (
      id TEXT PRIMARY KEY NOT NULL,
      username TEXT NOT NULL COLLATE NOCASE UNIQUE,
      name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('student', 'teacher', 'admin')),
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      terms_accepted_at INTEGER
    );
  `;
}

export function accountTransaction(db, callback) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = callback();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function ensureAccountSchema(db) {
  const hadForeignKeys = db.prepare('PRAGMA foreign_keys').get().foreign_keys;
  // SQLite needs foreign keys disabled while replacing the parent table.
  db.exec('PRAGMA foreign_keys = OFF');
  try {
    accountTransaction(db, () => {
      const accountSchema = db.prepare("SELECT sql FROM sqlite_schema WHERE type = 'table' AND name = 'accounts'").get();
      const needsMigration = accountSchema && !accountSchema.sql.includes("'admin'");
      if (!accountSchema) {
        db.exec(accountTable('accounts'));
      } else if (needsMigration) {
        db.exec(`
          ${accountTable('accounts_migration')}
          INSERT INTO accounts_migration (
            id, username, name, role, password_salt, password_hash, created_at, updated_at, terms_accepted_at
          )
          SELECT id, username, name, role, password_salt, password_hash, created_at, created_at, NULL FROM accounts;
          DROP TABLE accounts;
          ALTER TABLE accounts_migration RENAME TO accounts;
        `);
      }

      db.exec(`
        CREATE TABLE IF NOT EXISTS account_sessions (
          token_hash TEXT PRIMARY KEY NOT NULL,
          account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
          expires_at INTEGER NOT NULL,
          remember INTEGER NOT NULL DEFAULT 1 CHECK (remember IN (0, 1))
        );
        CREATE TABLE IF NOT EXISTS account_identifiers (
          identifier TEXT PRIMARY KEY NOT NULL,
          method TEXT NOT NULL CHECK (method IN ('email', 'phone')),
          account_id TEXT NOT NULL UNIQUE REFERENCES accounts(id) ON DELETE CASCADE,
          verified_at INTEGER
        );
        CREATE TABLE IF NOT EXISTS account_social_identities (
          provider TEXT NOT NULL CHECK (provider IN ('google', 'facebook', 'wechat')),
          app_id TEXT NOT NULL,
          subject TEXT NOT NULL,
          account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
          PRIMARY KEY (provider, app_id, subject)
        );
        CREATE INDEX IF NOT EXISTS account_sessions_by_expiry ON account_sessions(expires_at);
        CREATE INDEX IF NOT EXISTS account_sessions_by_account ON account_sessions(account_id);
      `);
      const sessionColumns = db.prepare('PRAGMA table_info(account_sessions)').all();
      if (!sessionColumns.some(column => column.name === 'remember')) {
        db.exec('ALTER TABLE account_sessions ADD COLUMN remember INTEGER NOT NULL DEFAULT 1 CHECK (remember IN (0, 1));');
      }
      const identifierColumns = db.prepare('PRAGMA table_info(account_identifiers)').all();
      if (!identifierColumns.some(column => column.name === 'verified_at')) {
        db.exec('ALTER TABLE account_identifiers ADD COLUMN verified_at INTEGER;');
      }
      if (needsMigration && db.prepare('PRAGMA foreign_key_check').get()) {
        throw new Error('Dữ liệu tài khoản hiện có không đạt kiểm tra liên kết SQLite.');
      }
    });
  } finally {
    if (hadForeignKeys) db.exec('PRAGMA foreign_keys = ON');
  }
}
