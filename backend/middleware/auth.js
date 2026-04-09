const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    console.log('🔍 Auth Header:', authHeader);
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        console.log('❌ No token provided');
        return res.status(401).json({ error: 'ไม่ได้รับอนุญาต กรุณาเข้าสู่ระบบ' });
    }
    
    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('✅ Decoded user:', { id: decoded.id, role: decoded.role, email: decoded.email });
        req.user = decoded;
        next();
    } catch (error) {
        console.error('❌ Token verification failed:', error.message);
        return res.status(403).json({ error: 'Token ไม่ถูกต้องหรือหมดอายุ' });
    }
};

const requireRole = (roles) => {
    return (req, res, next) => {
        console.log(`🔍 Checking role: ${req.user.role}, required: ${roles}`);
        if (!roles.includes(req.user.role)) {
            console.log('❌ Access denied - wrong role');
            return res.status(403).json({ error: 'สิทธิ์ไม่เพียงพอ' });
        }
        next();
    };
};

module.exports = { verifyToken, requireRole };