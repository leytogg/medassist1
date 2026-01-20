import { pool } from './db.js';
import bcrypt from 'bcrypt';

export const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Ensure core users exist: doctor, admin, plus demo users doctorNEW and adminNEW
    const usersToEnsure = [
      { username: 'doctor', password: 'doctor', name: 'Др. Хаус', role: 'doctor' },
      { username: 'admin', password: 'admin', name: 'Адміністратор', role: 'admin' },
      { username: 'doctorNEW', password: 'doctorNEW', name: 'Dr New', role: 'doctor' },
      { username: 'adminNEW', password: 'adminNEW', name: 'Admin New', role: 'admin' }
    ];

    const insertedUsers = {};
    for (const u of usersToEnsure) {
      const existing = await client.query('SELECT id FROM users WHERE username = $1', [u.username]);
      if (existing.rows.length === 0) {
        const hash = await bcrypt.hash(u.password, 10);
        const r = await client.query('INSERT INTO users (username, password, name, role) VALUES ($1,$2,$3,$4) RETURNING id', [u.username, hash, u.name, u.role]);
        insertedUsers[u.username] = r.rows[0].id;
      } else {
        insertedUsers[u.username] = existing.rows[0].id;
      }
    }

    // Ensure both 'doctor' and 'admin' have at least 3 patients each for demo purposes
    const doctorPatients = [
      ['Петренко Іван', '1980-05-12', 'Чоловік', '+380501112233', 'active'],
      ['Іваненко Сергій', '1982-06-01', 'Чоловік', '+380501113334', 'active'],
      ['Кравченко Ольга', '1991-08-12', 'Жінка', '+380501114445', 'active']
    ];

    const adminPatients = [
      ['Іванова Марія', '1990-07-22', 'Жінка', '+380671112233', 'active'],
      ['Шевченко Олег', '1975-03-15', 'Чоловік', '+380631112233', 'active'],
      ['Коваль Оксана', '1985-11-05', 'Жінка', '+380631114455', 'active']
    ];

    // Insert missing patients for doctor
    const doctorId = insertedUsers['doctor'];
    const doctorCountRes = await client.query('SELECT COUNT(*) FROM patients WHERE doctor_id = $1', [doctorId]);
    let doctorCount = parseInt(doctorCountRes.rows[0].count);
    for (let i = doctorCount; i < 3; i++) {
      const p = doctorPatients[i];
      await client.query('INSERT INTO patients (full_name, dob, gender, phone, status, doctor_id) VALUES ($1,$2,$3,$4,$5,$6)', [...p, doctorId]);
    }

    // Insert missing patients for admin
    const adminId = insertedUsers['admin'];
    const adminCountRes = await client.query('SELECT COUNT(*) FROM patients WHERE doctor_id = $1', [adminId]);
    let adminCount = parseInt(adminCountRes.rows[0].count);
    for (let i = adminCount; i < 3; i++) {
      const p = adminPatients[i];
      await client.query('INSERT INTO patients (full_name, dob, gender, phone, status, doctor_id) VALUES ($1,$2,$3,$4,$5,$6)', [...p, adminId]);
    }

    // After ensuring patients, gather some ids to seed medical history and appointments
    const res = await client.query("SELECT id FROM patients WHERE doctor_id IN ($1,$2) ORDER BY id DESC LIMIT 6", [doctorId, adminId]);
    const ids = res.rows.map(r => r.id);

    if (ids.length >= 4) {
      await client.query('INSERT INTO medical_history (patient_id, date, diagnosis, treatment, symptoms) VALUES ($1, NOW(), $2, $3, $4)', [ids[0], 'ГРВІ', 'Спокій, рясне пиття', 'температура, кашель']);
      await client.query('INSERT INTO medical_history (patient_id, date, diagnosis, treatment, symptoms) VALUES ($1, NOW(), $2, $3, $4)', [ids[1], 'Алергія', 'Антигістамінні', 'висип, свербіж']);
      await client.query('INSERT INTO medical_history (patient_id, date, diagnosis, treatment, symptoms) VALUES ($1, NOW(), $2, $3, $4)', [ids[2], 'Гіпертонія', 'Інгібітори АПФ', 'головний біль, шум у вухах']);
      await client.query('INSERT INTO medical_history (patient_id, date, diagnosis, treatment, symptoms) VALUES ($1, NOW(), $2, $3, $4)', [ids[3], 'Діабет', 'Інсулін', 'спрага, втома']);
    }

    // Appointments for demo (idempotent enough — duplicates unlikely)
    if (ids.length >= 6) {
      await client.query("INSERT INTO appointments (patient_id, date, time, type) VALUES ($1, '2025-12-28', '09:00', 'Первинний')", [ids[0]]);
      await client.query("INSERT INTO appointments (patient_id, date, time, type) VALUES ($1, '2025-12-28', '10:30', 'Консультація')", [ids[1]]);
      await client.query("INSERT INTO appointments (patient_id, date, time, type) VALUES ($1, '2025-12-29', '11:00', 'Повторний')", [ids[2]]);
      await client.query("INSERT INTO appointments (patient_id, date, time, type) VALUES ($1, '2025-12-29', '12:30', 'Первинний')", [ids[3]]);
      await client.query("INSERT INTO appointments (patient_id, date, time, type) VALUES ($1, '2025-12-30', '14:00', 'Консультація')", [ids[4]]);
    }

    const dRes = await client.query('SELECT COUNT(*) FROM diseases');
    if (parseInt(dRes.rows[0].count) === 0) {
      await client.query("INSERT INTO diseases (name, symptoms, base_probability) VALUES ('ГРВІ', ARRAY['кашель','нежить','температура'], 0.1), ('Гіпертонія', ARRAY['головний біль','шум у вухах'], 0.08), ('Алергія', ARRAY['висип','свербіж','набряк'], 0.05), ('Діабет', ARRAY['спрага','втома'], 0.04), ('Мігрень', ARRAY['сильний головний біль', 'нудота', 'світлобоязнь'], 0.03), ('Гастрит', ARRAY['біль у шлунку', 'печія'], 0.06)");
    }

    const mRes = await client.query('SELECT COUNT(*) FROM medications');
    if (parseInt(mRes.rows[0].count) === 0) {
      await client.query("INSERT INTO medications (name, type, contraindications) VALUES ('Парацетамол', 'Жарознижуюче', ARRAY['Печінка']), ('Ібупрофен', 'Протизапальне', ARRAY['Виразка']), ('Аспірин', 'Анальгетик', ARRAY['Дитячий вік']), ('Лоратадин', 'Антигістамінний', ARRAY['Не застосовувати з алкоголем']), ('Омепразол', 'Інгібітор протонної помпи', ARRAY['Вагітність']), ('Метформін', 'Протидіабетичний', ARRAY['Ниркова недостатність'])");
    }

    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
};

export default seed;
