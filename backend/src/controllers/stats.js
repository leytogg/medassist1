import { pool } from '../services/db.js';
import express from 'express';

/**
 * @openapi
 * /api/stats:
 *   get:
 *     summary: Отримати статистику системи
 *     tags: [Stats]
 *     responses:
 *       200:
 *         description: Успішна відповідь з статистикою
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 patients:
 *                   type: integer
 *                   description: Загальна кількість пацієнтів
 *                 appointments:
 *                   type: integer
 *                   description: Загальна кількість записів на прийом
 *                 diagnoses:
 *                   type: integer
 *                   description: Загальна кількість діагнозів
 *                 trends:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:      { type: string, format: date }
 *                       count:     { type: integer }
 *                 topDiagnoses:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:      { type: string }
 *                       count:     { type: integer }
 */     

const router = express.Router();
router.get('/', async (req, res) => {
    try {
        const pCount = await pool.query('SELECT count(*) FROM patients');
        const aCount = await pool.query('SELECT count(*) FROM appointments');
        const dCount = await pool.query('SELECT count(*) FROM medical_history');
        
        const apptTrend = await pool.query(`
            SELECT to_char(date, 'YYYY-MM-DD') as date, count(*) as count 
            FROM appointments 
            WHERE date >= NOW() - INTERVAL '7 days' 
            GROUP BY date ORDER BY date
        `);

        const diagStats = await pool.query(`
            SELECT diagnosis as name, count(*) as count 
            FROM medical_history 
            WHERE diagnosis IS NOT NULL
            GROUP BY diagnosis 
            ORDER BY count DESC LIMIT 5
        `);

        res.json({
            patients: parseInt(pCount.rows[0].count),
            appointments: parseInt(aCount.rows[0].count),
            diagnoses: parseInt(dCount.rows[0].count),
            
            trends: apptTrend.rows,
            topDiagnoses: diagStats.rows
        });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;