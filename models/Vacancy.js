const { DataTypes } = require('sequelize');
const db = require('../db');

const Vacancy = db.define('Vacancy', {
  title: { type: DataTypes.STRING(160), allowNull: false },
  company: { type: DataTypes.STRING(160), allowNull: false },
  city: { type: DataTypes.STRING(100), allowNull: false },
  salary: { type: DataTypes.INTEGER, allowNull: true, validate: { min: 0 } },
  employment: { type: DataTypes.STRING(60), allowNull: false, defaultValue: 'Полная занятость' },
  description: { type: DataTypes.TEXT, allowNull: false },
  requirements: { type: DataTypes.TEXT, allowNull: true },
  status: { type: DataTypes.ENUM('active', 'closed'), allowNull: false, defaultValue: 'active' }
}, { tableName: 'vacancies', timestamps: true });

module.exports = Vacancy;