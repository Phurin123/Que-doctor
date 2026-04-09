const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/auth');
const { getAvailableSlots } = require('../utils/timeSlots');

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
    
    return router;
};