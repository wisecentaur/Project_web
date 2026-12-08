import express from 'express';
import db from './db.js';

const app = express();

app.use(express.json());
app.use(express.static('public'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/items', (req, res) => {
  const items = db.prepare('SELECT * FROM items').all();
  res.json(items);
});

app.post('/api/items', (req, res) => {
  const { title, platform, price, condition, available } = req.body;

  if (!title || title.trim() === '' || title.trim().length > 100) {
    return res.status(400).json({ error: 'Назва гри обовʼязкова, до 100 символів' });
  }
  if (/[<>]/.test(title)) {
    return res.status(400).json({ error: 'Назва гри не може містити символи < і >' });
  }

  if (!platform || platform.trim() === '' || platform.trim().length > 50) {
    return res.status(400).json({ error: 'Оберіть платформу зі списку (до 50 символів)' });
  }
  if (/[<>]/.test(platform)) {
    return res.status(400).json({ error: 'Платформа не може містити символи < і >' });
  }

  const parsedPrice = Number(price);
  if (isNaN(parsedPrice) || parsedPrice < 100 || parsedPrice > 10000) {
    return res.status(400).json({ error: 'Коректна ціна має бути від 100 до 10 000 грн' });
  }

  if (!condition || condition.trim() === '' || condition.trim().length > 50) {
    return res.status(400).json({ error: 'Оберіть стан диска (до 50 символів)' });
  }
  
  if (/[<>]/.test(condition)) {
    return res.status(400).json({ error: 'Стан диска не може містити символи < і >' });
  }

  const result = db.prepare(`
    INSERT INTO items (title, platform, price, condition, available)
    VALUES (?, ?, ?, ?, ?)
  `).run(title.trim(), platform.trim(), parsedPrice, condition.trim(), available ? 1 : 0);

  const created = db
    .prepare('SELECT * FROM items WHERE id = ?')
    .get(result.lastInsertRowid);

  res.status(201).json(created);
});

app.delete('/api/items/:id', (req, res) => {
  const result = db
    .prepare('DELETE FROM items WHERE id = ?')
    .run(Number(req.params.id));

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Диск не знайдено' });
  }

  res.json({ ok: true });
});

app.get('/api/search', (req, res) => {
  const q = req.query.q || '';
  const items = db
    .prepare('SELECT * FROM items WHERE title LIKE ?')
    .all('%' + q + '%');
  res.json(items);
});

app.post('/api/orders', (req, res) => {
  const { name, phone, game, delivery } = req.body || {};
  const values = [name, phone, game, delivery].map(v => (typeof v === 'string' ? v.trim() : ''));

  if (values.some(v => v === '' || v.length > 100 || /[<>]/.test(v))) {
    return res.status(400).json({ error: 'Заповніть усі поля (без символів < і >)' });
  }
  if (!/^\+?\d{10,12}$/.test(values[1])) {
    return res.status(400).json({ error: 'Некоректний номер телефону' });
  }

  const result = db
    .prepare('INSERT INTO orders (name, phone, game, delivery) VALUES (?, ?, ?, ?)')
    .run(...values);

  res.status(201).json({ id: Number(result.lastInsertRowid) });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Сервер працює на порту ${PORT}`);
});