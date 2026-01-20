// backend/src/controllers/appointments.js

/**
 * @openapi
 * tags:
 *   - name: Appointments
 *     description: Прийоми пацієнтів
 */

/**
 * @openapi
 * /api/appointments:
 *   get:
 *     summary: Отримати список прийомів
 *     description: |
 *       - Лікар отримує тільки свої прийоми
 *       - Адміністратор отримує всі прийоми
 *       Кожен прийом містить doctorId для побудови календаря
 *     tags: [Appointments]
 *     responses:
 *       200:
 *         description: Список прийомів
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   patientId:
 *                     type: integer
 *                   doctorId:
 *                     type: integer
 *                   date:
 *                     type: string
 *                     format: date
 *                   time:
 *                     type: string
 *                     example: "10:30"
 *                   type:
 *                     type: string
 *                     example: "Первинний"
 *       401:
 *         description: Неавторизований
 *       403:
 *         description: Заборонено
 */

/**
 * @openapi
 * /api/appointments:
 *   get:
 *     summary: Список прийомів
 *     tags: [Appointments]
 *   post:
 *     summary: Додати прийом
 *     tags: [Appointments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               patientId: { type: integer }
 *               date: { type: string, format: date }
 *               time: { type: string }
 *               type: { type: string }
 *     responses:
 *       201:
 *         description: Створено
 */

/**
 * @openapi
 * /api/appointments/{id}:
 *   put:
 *     summary: Оновити прийом
 *     tags: [Appointments]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: integer }
 *   delete:
 *     summary: Видалити прийом
 *     tags: [Appointments]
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
    try {
        let filter = '';
        const params = [];

        if (req.user.role === 'doctor') {
            filter = 'WHERE p.doctor_id = $1';
            params.push(req.user.id);
        }

        const query = `
            SELECT
                a.id,
                a.patient_id AS "patientId",
                p.doctor_id AS "doctorId",
                to_char(a.date, 'YYYY-MM-DD') AS date,
                a.time,
                a.type
            FROM appointments a
            JOIN patients p ON a.patient_id = p.id
            ${filter}
            ORDER BY a.date, a.time
        `;

        const result = await pool.query(query, params);
        res.json(result.rows);

    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

router.get('/', async (req, res) => {
  try {
      const result = await pool.query(`
          SELECT id, patient_id as "patientId", time, 
                 to_char(date, 'YYYY-MM-DD') as date, type 
          FROM appointments
      `);
      res.json(result.rows);
  } catch (e) { 
      res.status(500).json({ error: e.message }); 
  }
});

router.post('/', async (req, res) => {
  const { patientId, time, date, type } = req.body;
  try {
      const p = await pool.query('SELECT id FROM patients WHERE id = $1', [patientId]);
      if (p.rows.length === 0) return res.status(404).json({ error: 'Пацієнта не знайдено' });

      // quick check
      const conflict = await pool.query('SELECT id FROM appointments WHERE date = $1 AND time = $2', [date, time]);
      if (conflict.rows.length > 0) return res.status(409).json({ error: "Цей час вже зайнято" });

      try {
          const result = await pool.query('INSERT INTO appointments (patient_id, time, date, type) VALUES ($1, $2, $3, $4) RETURNING *', [patientId, time, date, type]);
          const newAppt = result.rows[0];

          const io = req.app.get('io');
          io.emit('new_appointment', newAppt);

          res.status(201).json(newAppt);
      } catch (err) {
          if (err && err.code === '23505') return res.status(409).json({ error: 'Цей час вже зайнято' });
          throw err;
      }
  } catch (e) { console.error(e); res.status(500).json({ error: 'Internal server error' }); }
});

router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { time, date, type, patientId } = req.body;
  try {
      const p = await pool.query('SELECT id FROM patients WHERE id = $1', [patientId]);
      if (p.rows.length === 0) return res.status(404).json({ error: 'Пацієнта не знайдено' });

      const conflict = await pool.query('SELECT id FROM appointments WHERE date = $1 AND time = $2 AND id != $3', [date, time, id]);
      if (conflict.rows.length > 0) return res.status(409).json({ error: "Цей час вже зайнято іншим пацієнтом" });

      const result = await pool.query('UPDATE appointments SET time=$1, date=$2, type=$3, patient_id=$4 WHERE id=$5 RETURNING *', [time, date, type, patientId, id]);

      if (result.rows.length === 0) return res.status(404).json({ error: "Не знайдено" });

      const io = req.app.get('io');
      io.emit('update_appointment', result.rows[0]);

      res.json(result.rows[0]);
  } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
      const r = await pool.query(`SELECT a.id as appt_id, p.doctor_id FROM appointments a JOIN patients p ON a.patient_id = p.id WHERE a.id = $1`, [req.params.id]);
      if (r.rows.length === 0) return res.status(404).json({ error: 'Не знайдено' });

      const doctorId = r.rows[0].doctor_id;
      if (req.user.role !== 'admin' && req.user.id !== doctorId) {
          return res.status(403).json({ error: 'Немає права видаляти цей запис' });
      }

      await pool.query('DELETE FROM appointments WHERE id = $1', [req.params.id]);

      const io = req.app.get('io');
      io.emit('delete_appointment', req.params.id);

      res.json({ message: "Видалено" });
  } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;