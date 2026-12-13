const express = require('express');
const { Op } = require('sequelize');
const Vacancy = require('../models/Vacancy');
const User = require('../models/User');
const { auth, adminOnly } = require('../middleware/auth');
const router = express.Router();

const fields = ['title', 'company', 'city', 'salary', 'employment', 'description', 'requirements', 'status'];
function validate(body, partial = false) {
  for (const key of ['title', 'company', 'city', 'description']) {
    if ((!partial || body[key] !== undefined) && (typeof body[key] !== 'string' || !body[key].trim())) return `Поле «${key}» обязательно`;
  }
  if (body.salary !== undefined && body.salary !== '' && (!Number.isInteger(Number(body.salary)) || Number(body.salary) < 0)) return 'Зарплата должна быть неотрицательным числом';
  return null;
}
router.get('/', async (req, res, next) => {
  try {
    const where = { status: 'active' };
    if (req.query.q) where[Op.or] = ['title', 'company', 'city'].map(key => ({ [key]: { [Op.iLike]: `%${req.query.q}%` } }));
    if (req.query.city) where.city = { [Op.iLike]: `%${req.query.city}%` };
    const vacancies = await Vacancy.findAll({ where, include: [{ model: User, attributes: ['id', 'name'] }], order: [['createdAt', 'DESC']] });
    res.json(vacancies);
  } catch (error) { next(error); }
});
router.get('/mine', auth, async (req, res, next) => {
  try { res.json(await Vacancy.findAll({ where: req.user.role === 'admin' ? {} : { userId: req.user.id }, order: [['createdAt', 'DESC']] })); }
  catch (error) { next(error); }
});
router.get('/:id', async (req, res, next) => {
  try {
    const vacancy = await Vacancy.findByPk(req.params.id, { include: [{ model: User, attributes: ['id', 'name'] }] });
    if (!vacancy) return res.status(404).json({ error: 'Вакансия не найдена' });
    res.json(vacancy);
  } catch (error) { next(error); }
});
router.post('/', auth, async (req, res, next) => {
  try {
    const error = validate(req.body || {}); if (error) return res.status(400).json({ error });
    const data = Object.fromEntries(fields.filter(key => req.body[key] !== undefined).map(key => [key, req.body[key]]));
    if (data.salary === '') data.salary = null;
    const vacancy = await Vacancy.create({ ...data, userId: req.user.id });
    res.status(201).json(vacancy);
  } catch (error) { next(error); }
});
router.put('/:id', auth, async (req, res, next) => {
  try {
    const vacancy = await Vacancy.findByPk(req.params.id);
    if (!vacancy) return res.status(404).json({ error: 'Вакансия не найдена' });
    if (vacancy.userId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Нет прав на изменение этой вакансии' });
    const error = validate(req.body || {}, true); if (error) return res.status(400).json({ error });
    const data = Object.fromEntries(fields.filter(key => req.body[key] !== undefined).map(key => [key, req.body[key]]));
    if (data.salary === '') data.salary = null;
    await vacancy.update(data); res.json(vacancy);
  } catch (error) { next(error); }
});
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const vacancy = await Vacancy.findByPk(req.params.id);
    if (!vacancy) return res.status(404).json({ error: 'Вакансия не найдена' });
    if (vacancy.userId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Нет прав на удаление этой вакансии' });
    await vacancy.destroy(); res.json({ message: 'Вакансия удалена' });
  } catch (error) { next(error); }
});
module.exports = router;