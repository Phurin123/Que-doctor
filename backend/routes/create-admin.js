const mysql = require('mysql2');
const bcrypt = require('bcrypt');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
}).promise();

async function createAdmin() {
    const hashed = await bcrypt.hash('admin123', 10);
    try {
        await pool.query(
            `INSERT INTO users (email, password_hash, role, name) 
             VALUES ('admin@hospital.com', ?, 'admin', 'System Admin')`,
            [hashed]
        );
        console.log('✅ Admin created: admin@hospital.com / admin123');
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            console.log('ℹ️ Admin already exists');
        } else {
            console.error(err);
        }
    }
    process.exit();
}
createAdmin();