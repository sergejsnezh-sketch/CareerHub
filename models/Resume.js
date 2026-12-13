const { DataTypes } = require('sequelize');
const db = require('../db');

const Resume = db.define('Resume', {
  profession: { type: DataTypes.STRING(160), allowNull: false },
  experience: { type: DataTypes.STRING(100), allowNull: false },
  desiredSalary: { type: DataTypes.INTEGER, allowNull: true, validate: { min: 0 } },
  city: { type: DataTypes.STRING(100), allowNull: false },
  skills: { type: DataTypes.TEXT, allowNull: false },
  about: { type: DataTypes.TEXT, allowNull: true }
}, { tableName: 'resumes', timestamps: true });

module.exports = Resume;