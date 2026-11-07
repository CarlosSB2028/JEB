// Loads demo/seed.sql into the SQLite database once the API has created the tables.
// Usage: DATABASE_URL=/data/sqlite/app.sqlite node demo/seed.js
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3');

const dbPath = process.env.DATABASE_URL || '/data/sqlite/app.sqlite';
const sql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');

function tablesReady(db) {
  return new Promise((resolve) =>
    db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='user'", (err, row) =>
      resolve(!err && !!row),
    ),
  );
}

(async () => {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (fs.existsSync(dbPath)) {
      const db = new sqlite3.Database(dbPath);
      if (await tablesReady(db)) {
        db.exec(sql, (err) => {
          if (err) {
            console.error('Seed failed:', err.message);
            process.exit(1);
          }
          console.log('Demo data ready. Log in at http://localhost:8080 with admin@jeb.demo / demo1234');
          db.close();
        });
        return;
      }
      db.close();
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  console.error('Database tables never appeared, is the API running?');
  process.exit(1);
})();
