const { DataTypes } = require('sequelize');
const db = require('../db');

const Application = db.define('Application', {
  message: { type: DataTypes.TEXT, allowNull: true },
  status: { type: DataTypes.ENUM('new', 'viewed', 'accepted', 'rejected'), allowNull: false, defaultValue: 'new' }
}, { tableName: 'applications', timestamps: true, indexes: [{ unique: true, fields: ['vacancyId', 'resumeId'] }] });

module.exports = Application;