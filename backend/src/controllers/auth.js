// backend/src/controllers/auth.js

/**
 * @openapi
 * tags:
 *   - name: Auth
 *     description: Користувацька автентифікація
 */

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Логін користувача
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, password]
 *             properties:
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: JWT токен і дані користувача
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     name:
 *                       type: string
 *                     role:
 *                       type: string
 *       400:
 *         description: Відсутні username або password
 *       401:
 *         description: Невірні дані
 */

/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     summary: Повертає інформацію про поточного користувача
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Дані користувача
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     name:
 *                       type: string
 *                     role:
 *                       type: string
 */

import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { pool } from '../services/db.js'

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_change_in_prod';

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if(!username || !password) return res.status(400).json({ error: "Введіть логін та пароль" });

  try {
      const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
      if (result.rows.length > 0) {
          const user = result.rows[0];
          const match = await bcrypt.compare(password, user.password);
          if (!match) {
              await pool.query('INSERT INTO audit_logs (user_name, action, resource, severity, ip) VALUES ($1, $2, $3, $4, $5)', 
                  [username || 'Unknown', 'Login Failed', 'Auth', 'warning', req.ip]);
              return res.status(401).json({ error: 'Невірні дані' });
          }

          const token = jwt.sign({ id: user.id, name: user.name, role: user.role }, JWT_SECRET, { expiresIn: '12h' });
          
          await pool.query('INSERT INTO audit_logs (user_name, action, resource, severity, ip) VALUES ($1, $2, $3, $4, $5)', 
              [user.name, 'Login Success', 'Auth', 'success', req.ip]);
          
          res.json({ token, user: { id: user.id, name: user.name, role: user.role } });
      } else {
          await pool.query('INSERT INTO audit_logs (user_name, action, resource, severity, ip) VALUES ($1, $2, $3, $4, $5)', 
              [username || 'Unknown', 'Login Failed', 'Auth', 'warning', req.ip]);
          res.status(401).json({ error: 'Невірні дані' });
      }
  } catch (e) { console.error(e); res.status(500).json({ error: 'Internal server error' }); }
});
router.get('/me', (req, res) => { 
  res.json({ user: req.user }); 
});

export default router;
