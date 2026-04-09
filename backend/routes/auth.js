const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const router = express.Router();

module.exports = (db) => {
    // POST /api/auth/register - สมัครสมาชิก (เฉพาะ patient)
    router.post('/register', async (req, res) => {
        const { email, password, name, phone, role = 'patient' } = req.body;
        
        if (!email || !password || !name) {
            return res.status(400).json({ error: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
        }
        
        if (role !== 'patient') {
            return res.status(403).json({ error: 'สามารถสมัครได้เฉพาะผู้ป่วยเท่านั้น' });
        }
        
        try {
            // ตรวจสอบ email ซ้ำ
            const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
            if (existing.length > 0) {
                return res.status(409).json({ error: 'อีเมลนี้ถูกใช้งานแล้ว' });
            }
            
            const hashedPassword = await bcrypt.hash(password, 10);
            const [result] = await db.query(
                'INSERT INTO users (email, password_hash, role, name, phone) VALUES (?, ?, ?, ?, ?)',
                [email, hashedPassword, 'patient', name, phone || null]
            );
            
            const token = jwt.sign(
                { id: result.insertId, email, role: 'patient', name },
                process.env.JWT_SECRET,
                { expiresIn: '7d' }
            );
            
            res.status(201).json({
                token,
                user: { id: result.insertId, email, name, role: 'patient', phone }
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'เกิดข้อผิดพลาดในการสมัครสมาชิก' });
        }
    });
    
    // POST /api/auth/login - เข้าสู่ระบบ
    router.post('/login', async (req, res) => {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ error: 'กรุณากรอกอีเมลและรหัสผ่าน' });
        }
        
        try {
            const [users] = await db.query(
                `SELECT u.*, d.id as doctor_table_id, d.specialty 
                 FROM users u 
                 LEFT JOIN doctors d ON u.doctor_id = d.id 
                 WHERE u.email = ?`,
                [email]
            );
            
            if (users.length === 0) {
                return res.status(401).json({ error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
            }
            
            const user = users[0];
            const validPassword = await bcrypt.compare(password, user.password_hash);
            if (!validPassword) {
                return res.status(401).json({ error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
            }
            
            const token = jwt.sign(
                { 
                    id: user.id, 
                    email: user.email, 
                    role: user.role, 
                    name: user.name,
                    doctor_id: user.doctor_id
                },
                process.env.JWT_SECRET,
                { expiresIn: '7d' }
            );
            
            res.json({
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    phone: user.phone,
                    doctor_id: user.doctor_id,
                    specialty: user.specialty
                }
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ' });
        }
    });
    
    return router;
};