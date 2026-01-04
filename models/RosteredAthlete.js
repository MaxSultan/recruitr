const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const RosteredAthlete = sequelize.define('RosteredAthlete', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  firstName: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
    },
  },
  lastName: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
    },
  },
  athleteId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'athletes',
      key: 'id',
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  },
  weightClass: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 0,
    },
  },
  rosterStatus: {
    type: DataTypes.ENUM('active', 'inactive', 'injured', 'redshirt'),
    allowNull: false,
    defaultValue: 'active',
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'rostered_athletes',
  timestamps: true,
  indexes: [
    {
      unique: false,
      fields: ['athleteId'],
    },
    {
      unique: false,
      fields: ['weightClass'],
    },
    {
      unique: false,
      fields: ['rosterStatus'],
    },
  ],
});

module.exports = RosteredAthlete;

