require('dotenv').config();
const path = require('path');
const express = require('express');
const db = require('./db');
const User = require('./models/User');
const Vacancy = require('./models/Vacancy');
const Resume = require('./models/Resume');
const Application = require('./models/Application');
const authRoutes = require('./routes/auth');
const vacancyRoutes = require('./routes/vacancies');
const resumeRoutes = require('./routes/resumes');
const applicationRoutes = require('./routes/applications');
const errorHandler = require('./middleware/errorHandler');

User.hasMany(Vacancy, { foreignKey: { name: 'userId', allowNull: false }, onDelete: 'CASCADE' });
Vacancy.belongsTo(User, { foreignKey: { name: 'userId', allowNull: false } });
User.hasMany(Resume, { foreignKey: { name: 'userId', allowNull: false }, onDelete: 'CASCADE' });
Resume.belongsTo(User, { foreignKey: { name: 'userId', allowNull: false } });
Vacancy.hasMany(Application, { foreignKey: { name: 'vacancyId', allowNull: false }, onDelete: 'CASCADE' });
Application.belongsTo(Vacancy, { foreignKey: { name: 'vacancyId', allowNull: false } });
Resume.hasMany(Application, { foreignKey: { name: 'resumeId', allowNull: false }, onDelete: 'CASCADE' });
Application.belongsTo(Resume, { foreignKey: { name: 'resumeId', allowNull: false } });

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/auth', authRoutes);
app.use('/api/vacancies', vacancyRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/applications', applicationRoutes);
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'job-exchange' }));
app.get(/.*/, (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 8080;
async function start() {
  try {
    await db.authenticate();
    console.log('Подключение к PostgreSQL успешно');
    await db.sync({ alter: true });
    console.log('Таблицы users, vacancies, resumes, applications готовы');
    app.listen(PORT, () => console.log(`Сервер запущен: http://localhost:${PORT}`));
  } catch (error) {
    console.error('Не удалось запустить сервер:', error.message);
    process.exit(1);
  }
}
start();