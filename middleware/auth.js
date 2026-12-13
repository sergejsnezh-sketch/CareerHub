const crypto = require('crypto');
const User = require('../models/User');

function signToken(user) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({
    id: user.id, role: user.role,
    exp: Math.floor(Date.now() / 1000) + (Number(process.env.TOKEN_TTL_HOURS) || 24) * 3600
  })).toString('base64url');
  const data = `${header}.${payload}`;
  const signature = crypto.createHmac('sha256', process.env.JWT_SECRET || 'development_secret_change_me').update(data).digest('base64url');
  return `${data}.${signature}`;
}

async function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ error: 'Требуется авторизация' });
  try {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error('Invalid token');
    const data = `${parts[0]}.${parts[1]}`;
    const expected = crypto.createHmac('sha256', process.env.JWT_SECRET || 'development_secret_change_me').update(data).digest();
    const actual = Buffer.from(parts[2], 'base64url');
    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) throw new Error('Invalid signature');
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
    if (!payload.exp || payload.exp < Date.now() / 1000) throw new Error('Expired token');
    const user = await User.findByPk(payload.id, { attributes: ['id', 'name', 'email', 'role'] });
    if (!user) throw new Error('User not found');
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Недействительный или просроченный токен' });
  }
}

function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Доступ только для администратора' });
  next();
}

module.exports = { auth, adminOnly, signToken };