const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/auth');
const { getAvailableSlots, getAvailableDates } = require('../utils/timeSlots');

module.exports = (db) => {
    // GET /api/doctors - ดึงรายการหมอทั้งหมด (ไม่ต้องล็อกอิน)
    router.get('/', async (req, res) => {
        try {
            const [doctors] = await db.query('SELECT * FROM doctors ORDER BY id');
            res.json(doctors);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูลหมอ' });
        }
    });
    
    // GET /api/doctors/:id - ดึงข้อมูลหมอคนเดียว
    router.get('/:id', async (req, res) => {
        try {
            const [doctors] = await db.query('SELECT * FROM doctors WHERE id = ?', [req.params.id]);
            if (doctors.length === 0) {
                return res.status(404).json({ error: 'ไม่พบข้อมูลหมอ' });
            }
            res.json(doctors[0]);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูลหมอ' });
        }
    });
    
    // GET /api/doctors/:id/available-slots - ช่วงเวลาว่าง (ไม่ต้องล็อกอิน)
    router.get('/:id/available-slots', async (req, res) => {
        try {
            const { date } = req.query;
            if (!date) {
                return res.status(400).json({ error: 'กรุณาระบุวันที่' });
            }
            const availableSlots = await getAvailableSlots(req.params.id, date, db);
            res.json({ date, slots: availableSlots });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'เกิดข้อผิดพลาดในการดึงช่วงเวลา' });
        }
    });

    // GET /api/doctors/:id/available-dates - วันที่หมอว่าง (ไม่ต้องล็อกอิน)
    router.get('/:id/available-dates', async (req, res) => {
        try {
            const { start = new Date().toISOString().split('T')[0], days = 30 } = req.query;
            const availableDates = await getAvailableDates(req.params.id, start, parseInt(days), db);
            res.json({ dates: availableDates });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'เกิดข้อผิดพลาดในการดึงวันที่ว่าง' });
        }
    });
    
    // GET /api/doctors/my-profile (สำหรับหมอ) - ต้องการ authentication
    router.get('/my-profile', verifyToken, requireRole(['doctor']), async (req, res) => {
        try {
            const [doctors] = await db.query(
                'SELECT d.* FROM doctors d JOIN users u ON d.id = u.doctor_id WHERE u.id = ?',
                [req.user.id]
            );
            if (doctors.length === 0) {
                return res.status(404).json({ error: 'ไม่พบข้อมูลแพทย์' });
            }
            res.json(doctors[0]);
        } catch (error) {
            res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
        }
    });

    // ===== จัดการความว่างของหมอ (เฉพาะหมอ) =====

    // GET /api/doctors/my-availability - ดึงความว่างของหมอตัวเอง
    router.get('/my-availability', verifyToken, requireRole(['doctor']), async (req, res) => {
        try {
            const [doctors] = await db.query(
                'SELECT d.id FROM doctors d JOIN users u ON d.id = u.doctor_id WHERE u.id = ?',
                [req.user.id]
            );
            if (doctors.length === 0) {
                return res.status(404).json({ error: 'ไม่พบข้อมูลแพทย์' });
            }
            const doctorId = doctors[0].id;

            // ดึงวันที่ไม่ว่าง
            const [unavailableDates] = await db.query(
                'SELECT * FROM doctor_unavailable_dates WHERE doctor_id = ? ORDER BY unavailable_date DESC',
                [doctorId]
            );

            // ดึงเวลาว่างที่กำหนดไว้
            const [availabilities] = await db.query(
                'SELECT * FROM doctor_availability WHERE doctor_id = ? ORDER BY available_date DESC',
                [doctorId]
            );

            res.json({ unavailableDates, availabilities });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
        }
    });

    // POST /api/doctors/unavailable-date - บล็อกวันที่ไม่ว่าง
    router.post('/unavailable-date', verifyToken, requireRole(['doctor']), async (req, res) => {
        try {
            const { unavailable_date, reason } = req.body;
            if (!unavailable_date) {
                return res.status(400).json({ error: 'กรุณาระบุวันที่' });
            }

            const [doctors] = await db.query(
                'SELECT d.id FROM doctors d JOIN users u ON d.id = u.doctor_id WHERE u.id = ?',
                [req.user.id]
            );
            if (doctors.length === 0) {
                return res.status(404).json({ error: 'ไม่พบข้อมูลแพทย์' });
            }
            const doctorId = doctors[0].id;

            await db.query(
                'INSERT IGNORE INTO doctor_unavailable_dates (doctor_id, unavailable_date, reason) VALUES (?, ?, ?)',
                [doctorId, unavailable_date, reason || '']
            );

            res.json({ message: 'บล็อกวันที่เรียบร้อย' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
        }
    });

    // DELETE /api/doctors/unavailable-date/:id - ลบการบล็อกวันที่
    router.delete('/unavailable-date/:id', verifyToken, requireRole(['doctor']), async (req, res) => {
        try {
            const [doctors] = await db.query(
                'SELECT d.id FROM doctors d JOIN users u ON d.id = u.doctor_id WHERE u.id = ?',
                [req.user.id]
            );
            if (doctors.length === 0) {
                return res.status(404).json({ error: 'ไม่พบข้อมูลแพทย์' });
            }
            const doctorId = doctors[0].id;

            await db.query(
                'DELETE FROM doctor_unavailable_dates WHERE id = ? AND doctor_id = ?',
                [req.params.id, doctorId]
            );

            res.json({ message: 'ลบการบล็อกวันที่แล้ว' });
        } catch (error) {
            res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
        }
    });

    // POST /api/doctors/availability - กำหนดเวลาว่าง
    router.post('/availability', verifyToken, requireRole(['doctor']), async (req, res) => {
        try {
            const { available_date, start_time, end_time } = req.body;
            if (!available_date || !start_time || !end_time) {
                return res.status(400).json({ error: 'กรุณากรอกข้อมูลให้ครบ' });
            }

            const [doctors] = await db.query(
                'SELECT d.id FROM doctors d JOIN users u ON d.id = u.doctor_id WHERE u.id = ?',
                [req.user.id]
            );
            if (doctors.length === 0) {
                return res.status(404).json({ error: 'ไม่พบข้อมูลแพทย์' });
            }
            const doctorId = doctors[0].id;

            await db.query(
                'INSERT IGNORE INTO doctor_availability (doctor_id, available_date, start_time, end_time, is_available) VALUES (?, ?, ?, ?, TRUE)',
                [doctorId, available_date, start_time, end_time]
            );

            res.json({ message: 'เพิ่มเวลาว่างเรียบร้อย' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
        }
    });

    // DELETE /api/doctors/availability/:id - ลบเวลาว่าง
    router.delete('/availability/:id', verifyToken, requireRole(['doctor']), async (req, res) => {
        try {
            const [doctors] = await db.query(
                'SELECT d.id FROM doctors d JOIN users u ON d.id = u.doctor_id WHERE u.id = ?',
                [req.user.id]
            );
            if (doctors.length === 0) {
                return res.status(404).json({ error: 'ไม่พบข้อมูลแพทย์' });
            }
            const doctorId = doctors[0].id;

            await db.query(
                'DELETE FROM doctor_availability WHERE id = ? AND doctor_id = ?',
                [req.params.id, doctorId]
            );

            res.json({ message: 'ลบเวลาว่างแล้ว' });
        } catch (error) {
            res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
        }
    });

    return router;
};