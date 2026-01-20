// backend/src/controllers/patients.js

/**
 * @openapi
 * tags:
 *   - name: Patients
 *     description: Робота з пацієнтами
 */

/**
 * @openapi
 * /api/patients:
 *   get:
 *     summary: Отримати список пацієнтів разом з історією хвороби
 *     tags: [Patients]
 *     responses:
 *       200:
 *         description: Список пацієнтів
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id: { type: integer }
 *                       fullName: { type: string }
 *                       dob: { type: string, format: date }
 *                       gender: { type: string }
 *                       phone: { type: string }
 *                       allergies: { type: array, items: { type: string } }
 *                       chronicConditions: { type: array, items: { type: string } }
 *                       status: { type: string }
 *                       history:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             date: { type: string, format: date }
 *                             diagnosis: { type: string }
 *                             treatment: { type: string }
 *                             symptoms: { type: string }
 */

/**
 * @openapi
 * /api/patients:
 *   post:
 *     summary: Додати нового пацієнта
 *     tags: [Patients]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [fullName]
 *             properties:
 *               fullName: { type: string }
 *               dob: { type: string, format: date }
 *               gender: { type: string }
 *               phone: { type: string }
 *               allergies: { type: array, items: { type: string } }
 *               chronicConditions: { type: array, items: { type: string } }
 *               doctorId: { type: integer, description: 'ID лікаря (потрібен якщо створює адміністратор)' }
 *     responses:
 *       201:
 *         description: Створено
 */

/**
 * @openapi
 * /api/patients/{id}/archive:
 *   put:
 *     summary: Архівування / реактивація пацієнта
 *     tags: [Patients]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Новий статус пацієнта
 */

/**
 * @openapi
 * /api/patients/{id}/history:
 *   post:
 *     summary: Додати запис в історію хвороби пацієнта
 *     tags: [Patients]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               date: { type: string, format: date }
 *               diagnosis: { type: string }
 *               treatment: { type: string }
 *               symptoms: { type: string }
 *     responses:
 *       200:
 *         description: Збережено
 */

/**
 * @openapi
 * /api/patients/{id}:
 *   put:
 *     summary: Оновити дані пацієнта
 *     tags:
 *       - Patients
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               doctorId:
 *                 type: integer
 *                 description: Новий лікар
 *     responses:
 *       200:
 *         description: Дані оновлено

/**
 * @openapi
 * /api/patients/{id}:
 *   get:
 *     summary: Отримати одного пацієнта з історією
 *     tags: [Patients]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Пацієнт
 *       404:
 *         description: Не знайдено
 * 
 */

import express from 'express';
import { pool } from '../services/db.js';
const router = express.Router();

router.get('/:id', async (req, res) => {
    try {
        const query = `
            SELECT p.id, p.full_name as "fullName", p.dob, p.gender, p.phone,
                   p.allergies, p.chronic_conditions as "chronicConditions",
                   p.status, p.doctor_id as "doctorId", u.name as "doctorName",
                   COALESCE(
                     json_agg(
                       json_build_object(
                         'date', to_char(mh.date, 'YYYY-MM-DD'),
                         'diagnosis', mh.diagnosis,
                         'treatment', mh.treatment,
                         'symptoms', mh.symptoms
                       )
                     ) FILTER (WHERE mh.id IS NOT NULL),
                     '[]'
                   ) as history
            FROM patients p
            LEFT JOIN users u ON p.doctor_id = u.id
            LEFT JOIN medical_history mh ON p.id = mh.patient_id
            WHERE p.id = $1
            GROUP BY p.id, u.name;
        `;

        const result = await pool.query(query, [req.params.id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пацієнта не знайдено' });
        }

        res.json(result.rows[0]);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

router.get('/', async (req, res) => {
  try {
        let filter = '';
        let params = [];
        if (req.user.role === 'doctor') {
            filter = 'WHERE p.doctor_id = $1';
            params.push(req.user.id);
        }

        const query = `
            SELECT p.id, p.full_name as "fullName", p.dob, p.gender, p.phone, p.allergies, p.chronic_conditions as "chronicConditions", p.status, p.doctor_id as "doctorId", u.name as "doctorName",
            COALESCE(
                json_agg(
                    json_build_object('date', to_char(mh.date, 'YYYY-MM-DD'), 'diagnosis', mh.diagnosis, 'treatment', mh.treatment, 'symptoms', mh.symptoms)
                ) FILTER (WHERE mh.id IS NOT NULL), '[]'
            ) as history
            FROM patients p
            LEFT JOIN users u ON p.doctor_id = u.id
            LEFT JOIN medical_history mh ON p.id = mh.patient_id
            ${filter}
            GROUP BY p.id, u.name ORDER BY p.id DESC;
        `;
        const result = await pool.query(query, params);
        res.json({ data: result.rows });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', async (req, res) => {
  const { fullName, dob, gender, phone, allergies, chronicConditions, doctorId } = req.body;
  if (!fullName) return res.status(400).json({ error: "Ім'я обов'язкове" });

  try {
      let assignedDoctor = null;
      if (req.user.role === 'doctor') {
          assignedDoctor = req.user.id;
      } else if (req.user.role === 'admin') {
          if (!doctorId) return res.status(400).json({ error: 'Для створення пацієнта адміністратору потрібно вказати лікаря (doctorId)' });
          const r = await pool.query('SELECT role FROM users WHERE id=$1', [doctorId]);
          if (r.rows.length === 0 || r.rows[0].role !== 'doctor') return res.status(400).json({ error: 'Вказано некоректного лікаря' });
          assignedDoctor = doctorId;
      }

      const result = await pool.query(
          'INSERT INTO patients (full_name, dob, gender, phone, allergies, chronic_conditions, doctor_id) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
          [fullName, dob, gender, phone, allergies || [], chronicConditions || [], assignedDoctor]
      );
      res.status(201).json(result.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/:id', async (req, res) => {
    const { fullName, dob, gender, phone, allergies, chronicConditions, doctorId } = req.body;
    
    try {
        // If admin wants to change assigned doctor, validate
        if (doctorId && req.user.role !== 'admin') return res.status(403).json({ error: 'Тільки адміністратор може змінити призначення лікаря' });
        if (doctorId) {
            const r = await pool.query('SELECT role FROM users WHERE id=$1', [doctorId]);
            if (r.rows.length === 0 || r.rows[0].role !== 'doctor') return res.status(400).json({ error: 'Вказано некоректного лікаря' });
        }

        const fields = [];
        const values = [];
        let idx = 1;
        if (fullName !== undefined) { fields.push(`full_name = $${idx++}`); values.push(fullName); }
        if (dob !== undefined) { fields.push(`dob = $${idx++}`); values.push(dob); }
        if (gender !== undefined) { fields.push(`gender = $${idx++}`); values.push(gender); }
        if (phone !== undefined) { fields.push(`phone = $${idx++}`); values.push(phone); }
        if (allergies !== undefined) { fields.push(`allergies = $${idx++}`); values.push(allergies); }
        if (chronicConditions !== undefined) { fields.push(`chronic_conditions = $${idx++}`); values.push(chronicConditions); }
        if (doctorId !== undefined) { fields.push(`doctor_id = $${idx++}`); values.push(doctorId); }

        if (fields.length === 0) return res.status(400).json({ error: 'Немає полів для оновлення' });

        values.push(req.params.id);
        const sql = `UPDATE patients SET ${fields.join(', ')} WHERE id = $${idx} RETURNING id`;
        const updateResult = await pool.query(sql, values);

        if (updateResult.rows.length === 0) {
            return res.status(404).json({ error: "Пацієнта не знайдено" });
        }
        const query = `
            SELECT p.id, p.full_name as "fullName", p.dob, p.gender, p.phone, p.allergies, p.chronic_conditions as "chronicConditions", p.status, p.doctor_id as "doctorId", u.name as "doctorName",
            COALESCE(
                json_agg(
                    json_build_object('date', to_char(mh.date, 'YYYY-MM-DD'), 'diagnosis', mh.diagnosis, 'treatment', mh.treatment, 'symptoms', mh.symptoms)
                ) FILTER (WHERE mh.id IS NOT NULL), '[]'
            ) as history
            FROM patients p
            LEFT JOIN users u ON p.doctor_id = u.id
            LEFT JOIN medical_history mh ON p.id = mh.patient_id
            WHERE p.id = $1
            GROUP BY p.id, u.name;
        `;
        
        const result = await pool.query(query, [req.params.id]);
        res.json(result.rows[0]);

    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const r = await pool.query('SELECT doctor_id FROM patients WHERE id = $1', [req.params.id]);
        if (r.rows.length === 0) return res.status(404).json({ error: "Пацієнта не знайдено" });

        const doctorId = r.rows[0].doctor_id;
        if (req.user.role !== 'admin' && req.user.id !== doctorId) {
            return res.status(403).json({ error: 'Немає права видаляти цього пацієнта' });
        }

        await pool.query('DELETE FROM patients WHERE id = $1', [req.params.id]);
        res.json({ message: "Пацієнта видалено" });
    } catch (e) { console.error(e); res.status(500).json({ error: 'Internal server error' }); }
});

router.put('/:id/archive', async (req, res) => {
  try {
      const current = await pool.query('SELECT status FROM patients WHERE id=$1', [req.params.id]);
      if(current.rows.length === 0) return res.status(404).json({error: "Не знайдено"});
      
      const newStatus = current.rows[0].status === 'active' ? 'archived' : 'active';
      await pool.query('UPDATE patients SET status=$1 WHERE id=$2', [newStatus, req.params.id]);
      res.json({ status: newStatus });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/:id/history', async (req, res) => {
  const { date, diagnosis, treatment, symptoms } = req.body;
  try {
      const p = await pool.query('SELECT id FROM patients WHERE id = $1', [req.params.id]);
      if (p.rows.length === 0) return res.status(404).json({ error: 'Пацієнта не знайдено' });

      await pool.query('INSERT INTO medical_history (patient_id, date, diagnosis, treatment, symptoms) VALUES ($1, $2, $3, $4, $5)',
          [req.params.id, date, diagnosis, treatment, symptoms]);
      res.json({ message: "Збережено" });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Internal server error' }); }
});

export default router;