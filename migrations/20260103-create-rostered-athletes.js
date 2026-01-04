'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('rostered_athletes', {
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
      weightClass: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      rosterStatus: {
        type: Sequelize.ENUM('active', 'inactive', 'injured', 'redshirt'),
        allowNull: false,
        defaultValue: 'active',
      },
      startDate: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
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

    await queryInterface.addIndex('rostered_athletes', ['athleteId']);
    await queryInterface.addIndex('rostered_athletes', ['weightClass']);
    await queryInterface.addIndex('rostered_athletes', ['rosterStatus']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('rostered_athletes');
  },
};

