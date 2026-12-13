const express = require('express');
const Resume = require('../models/Resume');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const router = express.Router();
const required = ['profession', 'experience', 'city', 'skills'];
function validate(body, partial = false) {
  for (const key of required) if ((!partial || body[key] !== undefined) && (typeof body[key] !== 'string' || !body[key].trim())) return `Поле «${key}» обязательно`;
  if (body.desiredSalary !== undefined && body.desiredSalary !== '' && (!Number.isInteger(Number(body.desiredSalary)) || Number(body.desiredSalary) < 0)) return 'Желаемая зарплата должна быть неотрицательным числом';
  return null;
}
router.get('/', auth, async (req, res, next) => {
  try {
    const where = req.user.role === 'admin' ? {} : { userId: req.user.id };
    res.json(await Resume.findAll({ where, include: [{ model: User, attributes: ['id', 'name'] }], order: [['createdAt', 'DESC']] }));
  } catch (error) { next(error); }
});
router.get('/:id', auth, async (req, res, next) => {
  try {
    const resume = await Resume.findByPk(req.params.id, { include: [{ model: User, attributes: ['id', 'name'] }] });
    if (!resume) return res.status(404).json({ error: 'Резюме не найдено' });
    if (resume.userId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Нет доступа к этому резюме' });
    res.json(resume);
  } catch (error) { next(error); }
});
router.post('/', auth, async (req, res, next) => {
  try {
    const error = validate(req.body || {}); if (error) return res.status(400).json({ error });
    const data = Object.fromEntries([...required, 'desiredSalary', 'about'].filter(key => req.body[key] !== undefined).map(key => [key, req.body[key]]));
    if (data.desiredSalary === '') data.desiredSalary = null;
    const resume = await Resume.create({ ...data, userId: req.user.id });
    res.status(201).json(resume);
  } catch (error) { next(error); }
});
router.put('/:id', auth, async (req, res, next) => {
  try {
    const resume = await Resume.findByPk(req.params.id);
    if (!resume) return res.status(404).json({ error: 'Резюме не найдено' });
    if (resume.userId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Нет прав на изменение резюме' });
    const error = validate(req.body || {}, true); if (error) return res.status(400).json({ error });
    const data = Object.fromEntries([...required, 'desiredSalary', 'about'].filter(key => req.body[key] !== undefined).map(key => [key, req.body[key]]));
    if (data.desiredSalary === '') data.desiredSalary = null;
    await resume.update(data); res.json(resume);
  } catch (error) { next(error); }
});
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const resume = await Resume.findByPk(req.params.id);
    if (!resume) return res.status(404).json({ error: 'Резюме не найдено' });
    if (resume.userId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Нет прав на удаление резюме' });
    await resume.destroy(); res.json({ message: 'Резюме удалено' });
  } catch (error) { next(error); }
});
module.exports = router;