import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_change_in_prod';

const authenticateToken = (req, res, next) => {
    if (req.path.startsWith('/api-docs') || req.path === '/api/auth/login') {
        return next();
    }

    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Доступ заборонено: Токен відсутній' });

    try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = { id: payload.id, name: payload.name, role: payload.role };
    next();
    } catch (err) {
    console.error('JWT error:', err.message); 
    return res.status(403).json({ error: 'Доступ заборонено: Невірний або прострочений токен' });
    }
};

export default authenticateToken;
