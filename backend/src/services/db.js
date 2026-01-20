import { Pool } from 'pg';

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/medassist';
export const pool = new Pool({ connectionString: DATABASE_URL });

export const initDB = async () => {
    const client = await pool.connect();
    try {
        console.log('🔄 Система: Ініціалізація схеми бази даних...');
        await client.query('BEGIN');

        await client.query(`CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY, 
            username VARCHAR(50) UNIQUE NOT NULL, 
            password VARCHAR(100) NOT NULL, 
            name VARCHAR(100), 
            role VARCHAR(20) DEFAULT 'doctor'
        )`);

        await client.query(`CREATE TABLE IF NOT EXISTS patients (
            id SERIAL PRIMARY KEY, 
            full_name VARCHAR(150) NOT NULL, 
            dob DATE, 
            gender VARCHAR(20), 
            phone VARCHAR(20), 
            allergies TEXT[], 
            chronic_conditions TEXT[], 
            status VARCHAR(20) DEFAULT 'active',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`);

        // Ensure patients are assigned to a doctor (doctor_id references users)
        await client.query(`ALTER TABLE patients ADD COLUMN IF NOT EXISTS doctor_id INTEGER REFERENCES users(id)`);
        await client.query(`CREATE INDEX IF NOT EXISTS idx_patients_doctor_id ON patients(doctor_id)`);

        await client.query(`CREATE TABLE IF NOT EXISTS medical_history (
            id SERIAL PRIMARY KEY, 
            patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE, 
            date DATE NOT NULL, 
            diagnosis VARCHAR(100), 
            treatment TEXT, 
            symptoms TEXT
        )`);

        await client.query(`CREATE TABLE IF NOT EXISTS appointments (
            id SERIAL PRIMARY KEY, 
            patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE, 
            time VARCHAR(10) NOT NULL, 
            date DATE NOT NULL, 
            type VARCHAR(50) DEFAULT 'Первинний',
            UNIQUE(date, time)
        )`);

        await client.query(`CREATE TABLE IF NOT EXISTS diseases (
            id SERIAL PRIMARY KEY, 
            name VARCHAR(100) NOT NULL, 
            symptoms TEXT[], 
            base_probability FLOAT
        )`);

        await client.query(`CREATE TABLE IF NOT EXISTS medications (
            id SERIAL PRIMARY KEY, 
            name VARCHAR(100) NOT NULL, 
            type VARCHAR(100), 
            contraindications TEXT[], 
            incompatible_with TEXT[]
        )`);

        await client.query(`CREATE TABLE IF NOT EXISTS audit_logs (
            id SERIAL PRIMARY KEY, 
            user_name VARCHAR(100), 
            action VARCHAR(100), 
            resource VARCHAR(100), 
            severity VARCHAR(20), 
            ip VARCHAR(50), 
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP, 
            details TEXT
        )`);
        
        await client.query('COMMIT');
        console.log('✅ Система: База даних готова.');
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('❌ Система: Помилка ініціалізації БД:', err);
    } finally {
        client.release();
    }
};

export default { pool, initDB };
