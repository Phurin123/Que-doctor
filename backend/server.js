const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { initializeDatabase } = require('./db');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

let db;

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Server is running' });
});

async function startServer() {
    try {
        db = await initializeDatabase();
        
        const doctorsRouter = require('./routes/doctors')(db);
        const bookingsRouter = require('./routes/bookings')(db);
        const authRouter = require('./routes/auth')(db);
        const adminRouter = require('./routes/admin')(db);
        
        app.use('/api/doctors', doctorsRouter);
        app.use('/api/bookings', bookingsRouter);
        app.use('/api/auth', authRouter);
        app.use('/api/admin', adminRouter);
        
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

startServer();