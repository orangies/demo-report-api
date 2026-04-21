const Database = require('better-sqlite3');
const path = require('path');

let db = null;

function initializeDatabase() {
  const dbPath = path.join(__dirname, '../../test_db.db');
  
  db = new Database(dbPath);
  db.exec('PRAGMA journal_mode = WAL');

  createTablesIfNotExist();
  seedDataIfNeeded();
  
  return db;
}

function createTablesIfNotExist() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY,
      name TEXT,
      department TEXT,
      salary INTEGER
    )
  `);
}

function seedDataIfNeeded() {
  const count = db.prepare('SELECT COUNT(*) as count FROM employees').get();
  
  if (count.count === 0) {
    const stmt = db.prepare('INSERT INTO employees (name, department, salary) VALUES (?, ?, ?)');
    stmt.run('John Doe', 'Engineering', 75000);
    stmt.run('Jane Smith', 'Marketing', 65000);
    stmt.run('Bob Johnson', 'Engineering', 80000);
    stmt.run('Alice Williams', 'Sales', 70000);
  }
}

function getDatabase() {
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db;
}

function closeDatabase() {
  if (db) {
    db.close();
  }
}

module.exports = {
  initializeDatabase,
  getDatabase,
  closeDatabase
};
