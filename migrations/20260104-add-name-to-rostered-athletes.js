'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add firstName and lastName columns
    await queryInterface.addColumn('rostered_athletes', 'firstName', {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: '',
    });

    await queryInterface.addColumn('rostered_athletes', 'lastName', {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: '',
    });

    // Make athleteId nullable (remove NOT NULL constraint)
    await queryInterface.changeColumn('rostered_athletes', 'athleteId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'athletes',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    });

    // For existing records, we can't populate firstName/lastName if they don't have athleteId
    // So we'll keep the default empty string for now
    // In production, you'd want to backfill from the athlete table first
  },

  down: async (queryInterface, Sequelize) => {
    // Make athleteId NOT NULL again (but only if all records have athleteId)
    await queryInterface.changeColumn('rostered_athletes', 'athleteId', {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'athletes',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    });

    // Remove firstName and lastName columns
    await queryInterface.removeColumn('rostered_athletes', 'firstName');
    await queryInterface.removeColumn('rostered_athletes', 'lastName');
  },
};

