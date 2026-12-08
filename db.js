import Database from 'better-sqlite3';

const db = new Database('data.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    platform TEXT NOT NULL,
    price REAL NOT NULL,
    condition TEXT NOT NULL,
    available INTEGER NOT NULL
  )
`);

const count = db.prepare('SELECT COUNT(*) AS n FROM items').get().n;
if (count === 0) {
  const insert = db.prepare(`
    INSERT INTO items (title, platform, price, condition, available)
    VALUES (?, ?, ?, ?, ?)
  `);
  insert.run("Marvel's Spider-Man 2", 'PlayStation 5', 1850, 'Новий', 1);
  insert.run('God of War Ragnarok', 'PS4 / PS5', 1350, 'Вживаний', 1);
  insert.run('The Last of Us Part I', 'PlayStation 5', 1500, 'Вживаний', 0);
}

db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    game TEXT NOT NULL,
    delivery TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

export default db;