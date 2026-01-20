// backend/src/controllers/medications.js

/** @openapi
 * tags:
 *   - name: Medications
 *     description: Словник ліків
 */

/**
 * @openapi
 * /api/medications:
 *   get:
 *     summary: Список ліків
 *     tags: [Medications]
 *   post:
 *     summary: Додати ліки
 *     tags: [Medications]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               type: { type: string }
 *               contraindications: { type: array, items: { type: string } }
 *               incompatibleWith: { type: array, items: { type: string } }
 *     responses:
 *       201:
 *         description: Створено
 * /api/medications/{id}:
 *   delete:
 *     summary: Видалити ліки
 *     tags: [Medications]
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
    const r = await pool.query('SELECT id, name, type, contraindications, incompatible_with as "incompatibleWith" FROM medications');
    res.json(r.rows);
});

router.post('/', async (req, res) => {
    const { name, type, contraindications, incompatibleWith } = req.body;
    try {
        const r = await pool.query(
            'INSERT INTO medications (name, type, contraindications, incompatible_with) VALUES ($1, $2, $3, $4) RETURNING *', 
            [name, type, contraindications, incompatibleWith]
        );
        res.status(201).json(r.rows[0]);
    } catch (e) { 
        res.status(500).json({ error: e.message }); 
    }
});

router.delete('/:id', async (req, res) => { 
    try {
        if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
        await pool.query('DELETE FROM medications WHERE id=$1', [req.params.id]);
        res.json({ message: "Deleted" });
    } catch (e) { console.error(e); res.status(500).json({ error: 'Internal server error' }); }
});

export default router;
