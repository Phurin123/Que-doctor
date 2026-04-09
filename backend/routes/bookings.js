const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/auth');

module.exports = (db) => {
    // POST /api/bookings - สร้างการจอง (เฉพาะ patient)
    router.post('/', verifyToken, requireRole(['patient']), async (req, res) => {
        const { doctor_id, booking_date, booking_time } = req.body;
        const patient_id = req.user.id;
        
        if (!doctor_id || !booking_date || !booking_time) {
            return res.status(400).json({ error: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
        }
        
        try {
            // ตรวจสอบว่าซ้ำหรือไม่
            const [existing] = await db.query(
                'SELECT id FROM bookings WHERE doctor_id = ? AND booking_date = ? AND booking_time = ? AND status != "cancelled"',
                [doctor_id, booking_date, booking_time]
            );
            
            if (existing.length > 0) {
                return res.status(409).json({ error: 'ช่วงเวลานี้ถูกจองแล้ว' });
            }
            
            const [result] = await db.query(
                'INSERT INTO bookings (doctor_id, patient_id, booking_date, booking_time) VALUES (?, ?, ?, ?)',
                [doctor_id, patient_id, booking_date, booking_time]
            );
            
            const [newBooking] = await db.query(
                `SELECT b.*, d.name as doctor_name, d.specialty, u.name as patient_name, u.phone as patient_phone
                 FROM bookings b 
                 JOIN doctors d ON b.doctor_id = d.id 
                 JOIN users u ON b.patient_id = u.id
                 WHERE b.id = ?`,
                [result.insertId]
            );
            
            res.status(201).json(newBooking[0]);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'เกิดข้อผิดพลาดในการจองคิว' });
        }
    });
    
    // GET /api/bookings/my-bookings - ดึงคิวของผู้ป่วยที่ล็อกอิน
    router.get('/my-bookings', verifyToken, requireRole(['patient']), async (req, res) => {
        try {
            const [bookings] = await db.query(
                `SELECT b.*, d.name as doctor_name, d.specialty 
                 FROM bookings b 
                 JOIN doctors d ON b.doctor_id = d.id 
                 WHERE b.patient_id = ? AND b.status != 'cancelled'
                 ORDER BY b.booking_date DESC, b.booking_time ASC`,
                [req.user.id]
            );
            res.json(bookings);
        } catch (error) {
            res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
        }
    });
    
    // GET /api/bookings/doctor-appointments - ดึงคิวของหมอที่ล็อกอิน
    router.get('/doctor-appointments', verifyToken, requireRole(['doctor']), async (req, res) => {
        try {
            // หา doctor_id จาก user
            const [users] = await db.query('SELECT doctor_id FROM users WHERE id = ?', [req.user.id]);
            if (!users[0] || !users[0].doctor_id) {
                return res.status(400).json({ error: 'ไม่พบข้อมูลแพทย์' });
            }
            const doctor_id = users[0].doctor_id;
            
            const [bookings] = await db.query(
                `SELECT b.*, u.name as patient_name, u.phone as patient_phone 
                 FROM bookings b 
                 JOIN users u ON b.patient_id = u.id 
                 WHERE b.doctor_id = ? AND b.status != 'cancelled'
                 ORDER BY b.booking_date ASC, b.booking_time ASC`,
                [doctor_id]
            );
            res.json(bookings);
        } catch (error) {
            res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
        }
    });
    
    // DELETE /api/bookings/:id - ยกเลิกการจอง (เฉพาะเจ้าของหรือหมอ)
    router.delete('/:id', verifyToken, async (req, res) => {
        try {
            // ตรวจสอบว่าการจองนี้เป็นของผู้ป่วยหรือเป็นหมอของคิวนั้น
            const [booking] = await db.query(
                `SELECT b.*, u.doctor_id as doctor_owner_id 
                 FROM bookings b
                 JOIN users u ON b.patient_id = u.id
                 WHERE b.id = ?`,
                [req.params.id]
            );
            
            if (booking.length === 0) {
                return res.status(404).json({ error: 'ไม่พบข้อมูลการจอง' });
            }
            
            const isPatientOwner = booking[0].patient_id === req.user.id;
            const isDoctorOwner = req.user.role === 'doctor' && booking[0].doctor_owner_id === req.user.doctor_id;
            
            if (!isPatientOwner && !isDoctorOwner) {
                return res.status(403).json({ error: 'ไม่มีสิทธิ์ยกเลิกการจองนี้' });
            }
            
            await db.query('UPDATE bookings SET status = "cancelled" WHERE id = ?', [req.params.id]);
            res.json({ message: 'ยกเลิกการจองเรียบร้อย' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'เกิดข้อผิดพลาดในการยกเลิกการจอง' });
        }
    });
    
    return router;
};