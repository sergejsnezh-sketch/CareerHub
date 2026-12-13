const express = require('express');
const crypto = require('crypto');
const { promisify } = require('util');
const User = require('../models/User');
const { signToken, auth } = require('../middleware/auth');

const router = express.Router();
const scrypt = promisify(crypto.scrypt);

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const key = await scrypt(password, salt, 64);
  return `${salt}:${key.toString('hex')}`;
}
async function verifyPassword(password, stored) {
  const [salt, key] = (stored || '').split(':');
  if (!salt || !key) return false;
  const derived = await scrypt(password, salt, 64);
  const expected = Buffer.from(key, 'hex');
  return expected.length === derived.length && crypto.timingSafeEqual(expected, derived);
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    if (typeof name !== 'string' || name.trim().length < 2) return res.status(400).json({ error: 'Имя должно содержать минимум 2 символа' });
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return res.status(400).json({ error: 'Укажите корректный email' });
    if (typeof password !== 'string' || password.length < 8) return res.status(400).json({ error: 'Пароль должен содержать минимум 8 символов' });
    const exists = await User.findOne({ where: { email: email.trim().toLowerCase() } });
    if (exists) return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
    const user = await User.create({ name: name.trim(), email: email.trim().toLowerCase(), passwordHash: await hashPassword(password) });
    const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role };
    res.status(201).json({ message: 'Регистрация прошла успешно', token: signToken(user), user: safeUser });
  } catch (error) { next(error); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) return res.status(400).json({ error: 'Введите email и пароль' });
    const user = await User.findOne({ where: { email: email.trim().toLowerCase() } });
    if (!user || !(await verifyPassword(password, user.passwordHash))) return res.status(401).json({ error: 'Неверный email или пароль' });
    res.json({ message: 'Вход выполнен', token: signToken(user), user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (error) { next(error); }
});

router.get('/me', auth, (req, res) => res.json({ user: req.user }));
module.exports = router;