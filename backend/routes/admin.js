const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/auth');

module.exports = (db) => {
    // ทุก route ในนี้ต้องเป็น admin เท่านั้น
    router.use(verifyToken, requireRole(['admin']));

    // ========== DOCTORS MANAGEMENT ==========
    // GET /api/admin/doctors
    router.get('/doctors', async (req, res) => {
        try {
            const [doctors] = await db.query(`
                SELECT d.*, u.email, u.phone 
                FROM doctors d
                LEFT JOIN users u ON d.id = u.doctor_id
                ORDER BY d.id
            `);
            res.json(doctors);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // GET /api/admin/doctors/:id
    router.get('/doctors/:id', async (req, res) => {
        try {
            const [doctors] = await db.query('SELECT * FROM doctors WHERE id = ?', [req.params.id]);
            if (doctors.length === 0) return res.status(404).json({ error: 'ไม่พบแพทย์' });
            const [users] = await db.query('SELECT id, email, name, phone FROM users WHERE doctor_id = ?', [req.params.id]);
            res.json({ doctor: doctors[0], user: users[0] || null });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // POST /api/admin/doctors
    router.post('/doctors', async (req, res) => {
        const { name, specialty, description, image_url, email, password, phone } = req.body;
        if (!name || !specialty || !email || !password) {
            return res.status(400).json({ error: 'กรุณากรอกชื่อ, ความชำนาญ, อีเมล และรหัสผ่าน' });
        }
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            const [docResult] = await connection.query(
                'INSERT INTO doctors (name, specialty, description, image_url) VALUES (?, ?, ?, ?)',
                [name, specialty, description || null, image_url || null]
            );
            const doctorId = docResult.insertId;
            const hashedPassword = await bcrypt.hash(password, 10);
            await connection.query(
                `INSERT INTO users (email, password_hash, role, name, phone, doctor_id) 
                 VALUES (?, ?, 'doctor', ?, ?, ?)`,
                [email, hashedPassword, name, phone || null, doctorId]
            );
            await connection.commit();
            res.status(201).json({ message: 'เพิ่มแพทย์สำเร็จ', doctorId });
        } catch (err) {
            await connection.rollback();
            res.status(500).json({ error: err.message });
        } finally {
            connection.release();
        }
    });

    // PUT /api/admin/doctors/:id
    router.put('/doctors/:id', async (req, res) => {
        const doctorId = req.params.id;
        const { name, specialty, description, image_url, email, phone, password } = req.body;
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            await connection.query(
                'UPDATE doctors SET name = ?, specialty = ?, description = ?, image_url = ? WHERE id = ?',
                [name, specialty, description, image_url, doctorId]
            );
            let updateQuery = 'UPDATE users SET name = ?, email = ?, phone = ?';
            const params = [name, email, phone];
            if (password && password.trim() !== '') {
                const hashedPassword = await bcrypt.hash(password, 10);
                updateQuery += ', password_hash = ?';
                params.push(hashedPassword);
            }
            updateQuery += ' WHERE doctor_id = ?';
            params.push(doctorId);
            await connection.query(updateQuery, params);
            await connection.commit();
            res.json({ message: 'อัปเดตข้อมูลแพทย์สำเร็จ' });
        } catch (err) {
            await connection.rollback();
            res.status(500).json({ error: err.message });
        } finally {
            connection.release();
        }
    });

    // DELETE /api/admin/doctors/:id
    router.delete('/doctors/:id', async (req, res) => {
        try {
            await db.query('DELETE FROM doctors WHERE id = ?', [req.params.id]);
            res.json({ message: 'ลบแพทย์สำเร็จ' });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // ========== BOOKINGS MANAGEMENT ==========
    router.get('/bookings', async (req, res) => {
        try {
            const [bookings] = await db.query(`
                SELECT b.*, d.name as doctor_name, u.name as patient_name, u.phone as patient_phone
                FROM bookings b
                JOIN doctors d ON b.doctor_id = d.id
                JOIN users u ON b.patient_id = u.id
                ORDER BY b.booking_date DESC, b.booking_time DESC
            `);
            res.json(bookings);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    router.put('/bookings/:id', async (req, res) => {
        const { status, booking_date, booking_time } = req.body;
        try {
            await db.query(
                'UPDATE bookings SET status = ?, booking_date = ?, booking_time = ? WHERE id = ?',
                [status, booking_date, booking_time, req.params.id]
            );
            res.json({ message: 'อัปเดตการจองสำเร็จ' });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    router.delete('/bookings/:id', async (req, res) => {
        try {
            await db.query('DELETE FROM bookings WHERE id = ?', [req.params.id]);
            res.json({ message: 'ลบการจองสำเร็จ' });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // ========== PATIENTS MANAGEMENT ==========
    router.get('/patients', async (req, res) => {
        try {
            const [patients] = await db.query(`
                SELECT id, email, name, phone, created_at 
                FROM users WHERE role = 'patient'
                ORDER BY id
            `);
            res.json(patients);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    router.delete('/patients/:id', async (req, res) => {
        try {
            await db.query('DELETE FROM users WHERE id = ? AND role = "patient"', [req.params.id]);
            res.json({ message: 'ลบผู้ป่วยสำเร็จ' });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    return router;
};