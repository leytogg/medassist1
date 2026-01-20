import express from 'express';
import { pool } from '../services/db.js';
const router = express.Router();

/**
 * GET /api/users
 * Returns list of doctors (id, username, name)
 */
router.get('/', async (req, res) => {
    try {
        const r = await pool.query("SELECT id, username, name, role FROM users WHERE role = 'doctor' ORDER BY name");
        res.json(r.rows);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

export default router;
