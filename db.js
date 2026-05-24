const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'clinic.db');
const db = new sqlite3.Database(dbPath);

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

const initSql = `
CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  scheduled_time TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status TEXT NOT NULL DEFAULT 'pending'
);
`;

run(initSql).catch((error) => {
  console.error('Failed to initialize database:', error);
});

module.exports = {
  getSlotCount(slot) {
    return get('SELECT COUNT(*) AS count FROM appointments WHERE type = ? AND scheduled_time = ? AND status = ?', ['prebook', slot, 'pending'])
      .then((row) => row.count || 0);
  },

  getWalkinPosition() {
    return get('SELECT COUNT(*) AS count FROM appointments WHERE type = ? AND status = ?', ['walkin', 'pending'])
      .then((row) => row.count || 0);
  },

  createAppointment({ name, type, scheduled_time = null }) {
    return run(
      'INSERT INTO appointments (name, type, scheduled_time) VALUES (?, ?, ?)',
      [name, type, scheduled_time],
    ).then((result) => ({
      id: result.lastID,
      name,
      type,
      scheduled_time,
      status: 'pending',
    }));
  },

  getPendingWalkins() {
    return all('SELECT * FROM appointments WHERE type = ? AND status = ?', ['walkin', 'pending']);
  },

  getPendingPrebooks() {
    return all('SELECT * FROM appointments WHERE type = ? AND status = ?', ['prebook', 'pending']);
  },

  getAllAppointments() {
    return all('SELECT * FROM appointments ORDER BY created_at DESC');
  },
};
