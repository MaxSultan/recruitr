'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('match_evaluations', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      athleteId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'athletes',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      date: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      opponentName: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      // Physical Traits (20 pts)
      frameAndGrowth: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      balanceAndHips: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      athleticism: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      strengthForSize: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      // Motor & Conditioning (15 pts)
      thirdPeriodOutput: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      recovery: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      shotVolume: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      // Technical Foundation (20 pts)
      stanceAndMotion: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      handFighting: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      goToSkill: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      defense: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      // Mat IQ & Adaptability (15 pts)
      adjustments: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      situationalIQ: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      riskManagement: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      // Coachability & Character (20 pts)
      takesCoaching: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      bodyLanguage: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      workEthic: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      accountability: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      // Results Context (10 pts)
      scheduleStrength: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      lossQuality: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      notes: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      additionalModifiers: {
        type: Sequelize.INTEGER,
        allowNull: true,
        defaultValue: 0,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    // Add indexes
    await queryInterface.addIndex('match_evaluations', ['athleteId'], {
      name: 'match_evaluations_athlete_id_idx',
    });

    await queryInterface.addIndex('match_evaluations', ['date'], {
      name: 'match_evaluations_date_idx',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('match_evaluations');
  }
};

