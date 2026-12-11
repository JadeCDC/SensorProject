import { Router } from 'express';
import db from '../connection.js';   

const router = Router();

router.post('/events', async (req, res) => {
  const { light, temp } = req.body;

  if (!Number.isFinite(light) || !Number.isFinite(temp)) {
    return res.status(400).json({ error: 'light and temp must be numbers' });
  }

  try {
    await db.query(
      'INSERT INTO readings (recorded_at, brightness, temp) VALUES (NOW(), ?, ?)',
      [light, temp]
    );
    res.status(201).json({ ok: true });   
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'database error' });
  }
});

router.get('/readings', async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 100, 1), 1000);

  try {
    const rows = await db.query(
      `SELECT brightness AS light, temp, recorded_at AS created_at
       FROM readings
       ORDER BY recorded_at DESC
       LIMIT ${limit}`
    );
    const readings = rows.reverse().map(r => ({
      light: Number(r.light),
      temp: Number(r.temp),
      created_at: r.created_at,
    }));
    res.json(readings);   
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'database error' });
  }
});

export default router;