// backend/src/controllers/diseases.js

/**
 * @openapi
 * tags:
 *   - name: Diseases
 *     description: Словник хвороб
 */

/**
 * @openapi
 * /api/diseases:
 *   get:
 *     summary: Список хвороб
 *     tags: [Diseases]
 *   post:
 *     summary: Додати хворобу
 *     tags: [Diseases]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               symptoms: { type: array, items: { type: string } }
 *               baseProbability: { type: number }
 *     responses:
 *       201:
 *         description: Створено
 * /api/diseases/{id}:
 *   delete:
 *     summary: Видалити хворобу
 *     tags: [Diseases]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: integer }
 */

import express from 'express';
import { pool } from '../services/db.js';
const router = express.Router();

router.get('/', async (req, res) => {
  const r = await pool.query('SELECT id, name, symptoms, base_probability as "baseProbability" FROM diseases');
  res.json(r.rows);
});

router.post('/', async (req, res) => {
  const { name, symptoms, baseProbability } = req.body;
  try {
    const r = await pool.query('INSERT INTO diseases (name, symptoms, base_probability) VALUES ($1, $2, $3) RETURNING *', [name, symptoms, baseProbability]);
    res.status(201).json(r.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', async (req, res) => { 
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    await pool.query('DELETE FROM diseases WHERE id=$1', [req.params.id]);
    res.json({message: "Deleted"});
  } catch (e) { console.error(e); res.status(500).json({ error: 'Internal server error' }); }
});

export default router;
