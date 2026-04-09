// backend/add-doctor.js
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const readline = require('readline');
require('dotenv').config();

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const question = (query) => new Promise(resolve => rl.question(query, resolve));

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 1,
}).promise();

async function addDoctor() {
    try {
        console.log('\n=== เพิ่มข้อมูลแพทย์ใหม่ ===\n');

        const name = await question('ชื่อแพทย์ (เช่น นพ. สมชาย ใจดี): ');
        const specialty = await question('ความชำนาญ (เช่น อายุรกรรมทั่วไป): ');
        const description = await question('คำอธิบายเพิ่มเติม (กด Enter ข้ามได้): ') || '';
        const email = await question('อีเมลสำหรับเข้าสู่ระบบ: ');
        const phone = await question('เบอร์โทรศัพท์ (กด Enter ข้ามได้): ') || null;
        const password = await question('รหัสผ่าน: ');

        if (!name || !specialty || !email || !password) {
            console.log('\n❌ กรุณากรอกข้อมูลที่จำเป็นให้ครบ (ชื่อ, ความชำนาญ, อีเมล, รหัสผ่าน)');
            process.exit(1);
        }

        // 1. เพิ่มข้อมูลแพทย์
        const [docResult] = await pool.query(
            `INSERT INTO doctors (name, specialty, description, image_url) 
             VALUES (?, ?, ?, ?)`,
            [name, specialty, description, 'https://via.placeholder.com/150']
        );
        const doctorId = docResult.insertId;

        // 2. สร้าง user สำหรับแพทย์
        const hashedPassword = await bcrypt.hash(password, 10);
        await pool.query(
            `INSERT INTO users (email, password_hash, role, name, phone, doctor_id) 
             VALUES (?, ?, 'doctor', ?, ?, ?)`,
            [email, hashedPassword, name, phone, doctorId]
        );

        console.log(`\n✅ เพิ่มแพทย์สำเร็จ!`);
        console.log(`   อีเมล: ${email}`);
        console.log(`   รหัสผ่าน: ${password}`);
        console.log(`   doctor_id: ${doctorId}`);
        console.log(`\n🔐 สามารถนำอีเมลและรหัสผ่านนี้ไปเข้าสู่ระบบได้เลย\n`);

        process.exit(0);
    } catch (err) {
        console.error('\n❌ เกิดข้อผิดพลาด:', err.message);
        if (err.code === 'ER_DUP_ENTRY') {
            console.log('   สาเหตุ: อีเมลนี้มีอยู่ในระบบแล้ว');
        }
        process.exit(1);
    } finally {
        rl.close();
    }
}

addDoctor();