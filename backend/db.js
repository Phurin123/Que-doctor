const mysql = require('mysql2');
const dotenv = require('dotenv');
const bcrypt = require('bcrypt');

dotenv.config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const promisePool = pool.promise();

async function initializeDatabase() {
    try {
        await promisePool.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
        await promisePool.query(`USE ${process.env.DB_NAME}`);

        // 1. doctors
        await promisePool.query(`
            CREATE TABLE IF NOT EXISTS doctors (
                id INT PRIMARY KEY AUTO_INCREMENT,
                name VARCHAR(100) NOT NULL,
                specialty VARCHAR(100) NOT NULL,
                description TEXT,
                image_url VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // 2. users (เพิ่ม admin ใน ENUM)
        await promisePool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT PRIMARY KEY AUTO_INCREMENT,
                email VARCHAR(100) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                role ENUM('patient', 'doctor', 'admin') NOT NULL,
                name VARCHAR(100) NOT NULL,
                phone VARCHAR(20),
                doctor_id INT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE SET NULL
            )
        `);

        // 3. bookings
        await promisePool.query(`
            CREATE TABLE IF NOT EXISTS bookings (
                id INT PRIMARY KEY AUTO_INCREMENT,
                doctor_id INT NOT NULL,
                booking_date DATE NOT NULL,
                booking_time TIME NOT NULL,
                status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'confirmed',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
                UNIQUE KEY unique_booking (doctor_id, booking_date, booking_time)
            )
        `);

        // 5. doctor_availability - หมอกำหนดเวลาว่างรายวัน
        await promisePool.query(`
            CREATE TABLE IF NOT EXISTS doctor_availability (
                id INT PRIMARY KEY AUTO_INCREMENT,
                doctor_id INT NOT NULL,
                available_date DATE NOT NULL,
                start_time TIME NOT NULL,
                end_time TIME NOT NULL,
                is_available BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
                UNIQUE KEY unique_slot (doctor_id, available_date, start_time)
            )
        `);

        // 6. doctor_unavailable_dates - หมอบล็อกวันที่ไม่ว่าง (ลาพักร้อน, วันหยุด)
        await promisePool.query(`
            CREATE TABLE IF NOT EXISTS doctor_unavailable_dates (
                id INT PRIMARY KEY AUTO_INCREMENT,
                doctor_id INT NOT NULL,
                unavailable_date DATE NOT NULL,
                reason VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
                UNIQUE KEY unique_unavailable (doctor_id, unavailable_date)
            )
        `);

        // 4. migration: เพิ่ม patient_id
        try {
            const [columns] = await promisePool.query(`
                SELECT COLUMN_NAME 
                FROM INFORMATION_SCHEMA.COLUMNS 
                WHERE TABLE_NAME = 'bookings' AND COLUMN_NAME = 'patient_id'
            `);
            if (columns.length === 0) {
                await promisePool.query(`ALTER TABLE bookings ADD COLUMN patient_id INT AFTER doctor_id`);
                await promisePool.query(`
                    ALTER TABLE bookings 
                    ADD FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE
                `);
                console.log('✅ Added patient_id column and foreign key to bookings');
            } else {
                console.log('ℹ️ patient_id column already exists');
            }
        } catch (err) {
            console.error('Migration error:', err.message);
        }

        // 5. เพิ่มข้อมูลตัวอย่าง
        const [doctorsCount] = await promisePool.query('SELECT COUNT(*) as count FROM doctors');
        if (doctorsCount[0].count === 0) {
            await promisePool.query(`
                INSERT INTO doctors (name, specialty, description, image_url) VALUES
                ('นพ. สมชาย ใจดี', 'อายุรกรรมทั่วไป', 'แพทย์ผู้เชี่ยวชาญด้านอายุรกรรม มีประสบการณ์มากกว่า 10 ปี', 'https://th.bing.com/th/id/OIP.i2XKP7uiWoh1hDvsU343_AHaE8?w=293&h=195&c=7&r=0&o=7&dpr=1.5&pid=1.7&rm=3'),
                ('พญ. สุภาพร รักษ์ดี', 'กุมารเวชกรรม', 'ดูแลรักษาโรคเด็ก ด้วยความรักและความเข้าใจ', 'https://via.placeholder.com/150'),
                ('นพ. วิชัย แข็งแรง', 'ศัลยกรรมทั่วไป', 'ศัลยแพทย์มากประสบการณ์ ดูแลผู้ป่วยด้วยความใส่ใจ', 'https://via.placeholder.com/150'),
                ('พญ. วรรณดี สบายใจ', 'จิตเวชศาสตร์', 'ให้คำปรึกษาด้านสุขภาพจิต ด้วยความเข้าใจ', 'https://via.placeholder.com/150')
            `);
            console.log('✅ Added sample doctors');
        }

        const [usersCount] = await promisePool.query('SELECT COUNT(*) as count FROM users');
        if (usersCount[0].count === 0) {
            // สร้าง user สำหรับแพทย์
            const [doctors] = await promisePool.query('SELECT * FROM doctors');
            for (const doctor of doctors) {
                const hashedPassword = await bcrypt.hash('doctor123', 10);
                await promisePool.query(
                    `INSERT INTO users (email, password_hash, role, name, phone, doctor_id) 
                     VALUES (?, ?, 'doctor', ?, ?, ?)`,
                    [
                        `${doctor.name.replace(/\s/g, '').toLowerCase()}@doctor.com`,
                        hashedPassword,
                        doctor.name,
                        '0811111111',
                        doctor.id
                    ]
                );
            }
            // สร้าง patient ทดสอบ
            const hashedPasswordPatient = await bcrypt.hash('patient123', 10);
            await promisePool.query(
                `INSERT INTO users (email, password_hash, role, name, phone) 
                 VALUES (?, ?, 'patient', ?, ?)`,
                ['patient@example.com', hashedPasswordPatient, 'คนไข้ตัวอย่าง', '0899999999']
            );

            // ✅ สร้าง admin user
            const adminHash = await bcrypt.hash('admin123', 10);
            await promisePool.query(
                `INSERT INTO users (email, password_hash, role, name) 
                 VALUES (?, ?, 'admin', ?)`,
                ['admin@hospital.com', adminHash, 'System Administrator']
            );
            console.log('✅ Added admin user: admin@hospital.com / admin123');
            console.log('✅ Added sample users (doctors, patient)');
        }

        console.log('Database initialized successfully');
        return promisePool;
    } catch (error) {
        console.error('Database initialization failed:', error);
        throw error;
    }
}

module.exports = {
    pool: promisePool,
    initializeDatabase
};