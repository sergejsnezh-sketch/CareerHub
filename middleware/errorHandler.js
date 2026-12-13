module.exports = (error, req, res, next) => {
  console.error(error);
  if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({ error: error.errors?.map(item => item.message).join('; ') || 'Некорректные данные' });
  }
  if (error.name === 'SequelizeForeignKeyConstraintError') return res.status(400).json({ error: 'Связанная запись не найдена' });
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
};