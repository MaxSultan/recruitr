const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const WeeklyEvaluation = sequelize.define('WeeklyEvaluation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  rosteredAthleteId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'rostered_athletes',
      key: 'id',
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  },
  weekStartDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  // Section 1: Daily Standards (Team-Wide)
  practicesCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0,
    },
  },
  practiceAttendanceScore: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Total points from practice attendance (+1 on time, -2 late/missing)',
  },
  effortScore: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Total points from effort (+1 full pace, -1 not)',
  },
  conditioningFinishScore: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Total points from conditioning (+1 completes, -1 doesn\'t)',
  },
  focusScore: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Total points from focus (+1 no loafing, -1 loafing/talking)',
  },
  weightDisciplineScore: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Total points from weight discipline (+1 on plan, -2 off plan)',
  },
  // Section 2: Match Margins (Per Match)
  matchesCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0,
    },
  },
  firstTakedownCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of matches with first takedown (+2 each)',
  },
  noFreePointsCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of matches with no free points (+2 each)',
  },
  escapeUnder10Count: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of escapes under :10 (+2 each)',
  },
  rideOver30Count: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of rides > :30 (+2 each)',
  },
  boundaryControlCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of matches with boundary control (+1 each)',
  },
  penaltyFreeCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of penalty-free matches (+1 each)',
  },
  // Section 3: Negatives
  missedWeightCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of times missed weight (-5 each)',
  },
  teamRuleViolationCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of team rule violations (-3 each)',
  },
  backingToEdgeCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of times backing to edge repeatedly (-2 each)',
  },
  lazyShotFromSpaceCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of lazy shots from space (-2 each)',
  },
  unforcedStallCallCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of unforced stall calls (-2 each)',
  },
  quittingPositionCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of times quitting position (-3 each)',
  },
  // Section 4: Weekly Grind Points
  winsWrestleOffCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of wrestle-off wins (+3 each)',
  },
  bonusPointWinCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of bonus point wins (+2 each)',
  },
  lateMatchComebackCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of late-match comebacks (+3 each)',
  },
  teamFirstBehaviorCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of team-first behaviors (+1 each)',
  },
  filmCorrectionAppliedCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of film corrections applied (+2 each)',
  },
  // Calculated total score (can be recalculated)
  totalScore: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'weekly_evaluations',
  timestamps: true,
  indexes: [
    {
      unique: false,
      fields: ['rosteredAthleteId'],
    },
    {
      unique: false,
      fields: ['weekStartDate'],
    },
    {
      unique: true,
      fields: ['rosteredAthleteId', 'weekStartDate'],
      name: 'unique_athlete_week',
    },
  ],
});

module.exports = WeeklyEvaluation;

