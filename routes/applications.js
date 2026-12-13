const express = require('express');
const Application = require('../models/Application');
const Vacancy = require('../models/Vacancy');
const Resume = require('../models/Resume');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const router = express.Router();

router.post('/', auth, async (req, res, next) => {
  try {
    const { vacancyId, resumeId, message } = req.body || {};
    if (!Number.isInteger(Number(vacancyId)) || !Number.isInteger(Number(resumeId))) return res.status(400).json({ error: 'Укажите вакансию и резюме' });
    const [vacancy, resume] = await Promise.all([Vacancy.findByPk(vacancyId), Resume.findByPk(resumeId)]);
    if (!vacancy || vacancy.status !== 'active') return res.status(404).json({ error: 'Активная вакансия не найдена' });
    if (!resume) return res.status(404).json({ error: 'Резюме не найдено' });
    if (resume.userId !== req.user.id) return res.status(403).json({ error: 'Можно отправить только собственное резюме' });
    const application = await Application.create({ vacancyId, resumeId, message: typeof message === 'string' ? message.trim() : null });
    res.status(201).json(application);
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') return res.status(400).json({ error: 'Вы уже откликались на эту вакансию с этим резюме' });
    next(error);
  }
});

router.get('/mine', auth, async (req, res, next) => {
  try {
    const where = req.user.role === 'admin' ? {} : undefined;
    const applications = await Application.findAll({
      include: [
        { model: Vacancy, attributes: ['id', 'title', 'company', 'userId'] },
        { model: Resume, attributes: ['id', 'profession', 'userId'], include: [{ model: User, attributes: ['id', 'name'] }] }
      ],
      order: [['createdAt', 'DESC']]
    });
    const filtered = req.user.role === 'admin' ? applications : applications.filter(a => a.resume?.userId === req.user.id || a.vacancy?.userId === req.user.id);
    res.json(filtered);
  } catch (error) { next(error); }
});

router.patch('/:id/status', auth, async (req, res, next) => {
  try {
    const application = await Application.findByPk(req.params.id, { include: [{ model: Vacancy }] });
    if (!application) return res.status(404).json({ error: 'Отклик не найден' });
    if (req.user.role !== 'admin' && application.Vacancy?.userId !== req.user.id) return res.status(403).json({ error: 'Нет прав изменять этот отклик' });
    const allowed = ['new', 'viewed', 'accepted', 'rejected'];
    if (!allowed.includes(req.body?.status)) return res.status(400).json({ error: 'Недопустимый статус отклика' });
    await application.update({ status: req.body.status });
    res.json(application);
  } catch (error) { next(error); }
});
module.exports = router;