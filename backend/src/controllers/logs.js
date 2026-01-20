// backend/src/controllers/logs.js

/**
 * @openapi
 * tags:
 *   - name: Logs
 *     description: Аудит дій користувачів
 */

/**
 * @openapi
 * /api/logs:
 *   get:
 *     summary: Отримати останні 200 записів
 *     tags: [Logs]
 *   post:
 *     summary: Додати лог
 *     tags: [Logs]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               user: { type: string }
 *               action: { type: string }
 *               resource: { type: string }
 *               severity: { type: string }
 *               details: { type: string }
 *     responses:
 *       201:
 *         description: Logged
 */

import express from 'express';
import { pool } from '../services/db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const r = await pool.query('SELECT id, user_name as "user", action, resource, severity, ip, timestamp, details FROM audit_logs ORDER BY timestamp DESC LIMIT 200');
  res.json(r.rows);
});

router.post('/', async (req, res) => {
  const { user, action, resource, severity, details } = req.body;
  try {
      await pool.query('INSERT INTO audit_logs (user_name, action, resource, severity, ip, details) VALUES ($1, $2, $3, $4, $5, $6)',
          [user, action, resource, severity, req.ip, details]);
      res.status(201).json({ message: "Logged" });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;
