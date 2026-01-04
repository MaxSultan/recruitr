const sequelize = require('../config/sequelize');
const Athlete = require('./Athlete');
const Season = require('./Season');
const MatchEvaluation = require('./MatchEvaluation');
const RosteredAthlete = require('./RosteredAthlete');
const WeeklyEvaluation = require('./WeeklyEvaluation');

// Define associations
Athlete.hasMany(Season, {
  foreignKey: 'athleteId',
  as: 'seasons',
});

Season.belongsTo(Athlete, {
  foreignKey: 'athleteId',
  as: 'athlete',
});

Athlete.hasMany(MatchEvaluation, {
  foreignKey: 'athleteId',
  as: 'matchEvaluations',
});

MatchEvaluation.belongsTo(Athlete, {
  foreignKey: 'athleteId',
  as: 'athlete',
});

Athlete.hasMany(RosteredAthlete, {
  foreignKey: 'athleteId',
  as: 'rosteredAthletes',
});

RosteredAthlete.belongsTo(Athlete, {
  foreignKey: 'athleteId',
  as: 'athlete',
});

RosteredAthlete.hasMany(WeeklyEvaluation, {
  foreignKey: 'rosteredAthleteId',
  as: 'weeklyEvaluations',
});

WeeklyEvaluation.belongsTo(RosteredAthlete, {
  foreignKey: 'rosteredAthleteId',
  as: 'rosteredAthlete',
});

// Export models and sequelize instance
module.exports = {
  sequelize,
  Athlete,
  Season,
  MatchEvaluation,
  RosteredAthlete,
  WeeklyEvaluation,
};

// Function to sync database (create tables)
const syncDatabase = async (force = false) => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    await sequelize.sync({ force });
    console.log('✅ Database synchronized successfully.');
    
    if (force) {
      console.log('⚠️  Database tables recreated (all data cleared).');
    }
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
    throw error;
  }
};

module.exports.syncDatabase = syncDatabase;
