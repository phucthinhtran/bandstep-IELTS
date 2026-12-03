import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { ensureAccountSchema } from './src/account-schema.mjs';

const [command, id, role, ...extra] = process.argv.slice(2);
const roles = new Set(['student', 'teacher', 'admin']);
const accountIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function setRole(db, accountId, nextRole) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const account = db.prepare('SELECT role FROM accounts WHERE id = ?').get(accountId);
    if (!account) throw new Error('Không tìm thấy tài khoản có ID này.');
    if (account.role !== nextRole) {
      db.prepare('UPDATE accounts SET role = ?, updated_at = ? WHERE id = ?').run(nextRole, Date.now(), accountId);
      db.prepare('DELETE FROM account_sessions WHERE account_id = ?').run(accountId);
    }
    db.exec('COMMIT');
    console.log(account.role === nextRole ? 'Tài khoản đã có quyền này.' : 'Đã cập nhật quyền. Tài khoản cần đăng nhập lại.');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

function run() {
  const validList = command === 'list' && id === undefined;
  const validSet = command === 'set' && accountIdPattern.test(id ?? '') && roles.has(role) && !extra.length;
  if (!validList && !validSet) {
    throw new Error('Dùng node Quan-ly-vai-tro.mjs list hoặc node Quan-ly-vai-tro.mjs set <ID> <student|teacher|admin>.');
  }

  const directory = process.env.BANDSTEP_DATA_DIR
    ? resolve(process.env.BANDSTEP_DATA_DIR)
    : fileURLToPath(new URL('./.bandstep-data', import.meta.url));
  const databaseFile = join(directory, 'bandstep.sqlite');
  if (!existsSync(databaseFile)) throw new Error('Chưa có cơ sở dữ liệu Bandstep. Hãy khởi động website trước.');

  const db = new DatabaseSync(databaseFile);
  try {
    db.exec('PRAGMA busy_timeout = 2500; PRAGMA foreign_keys = ON;');
    ensureAccountSchema(db);
    if (validList) {
      console.table(db.prepare('SELECT id, name, role FROM accounts ORDER BY created_at, id').all());
    } else {
      setRole(db, id.toLowerCase(), role);
    }
  } finally {
    db.close();
  }
}

try {
  run();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
