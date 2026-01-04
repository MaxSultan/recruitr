const { RosteredAthlete, Athlete } = require('../models');
const { Op } = require('sequelize');

class RosteredAthleteController {
  /**
   * Get all rostered athletes with pagination, sorting, and filtering
   */
  async index(req, res) {
    try {
      const {
        page = 1,
        limit = 50,
        sortBy = 'lastName',
        sortOrder = 'ASC',
        rosterStatus,
        weightClass,
        search,
      } = req.query;

      const offset = (parseInt(page) - 1) * parseInt(limit);
      const whereClause = {};

      // Apply filters
      if (rosterStatus) {
        whereClause.rosterStatus = rosterStatus;
      }

      if (weightClass) {
        whereClause.weightClass = parseInt(weightClass);
      }

      // Add search to where clause (search firstName and lastName directly on RosteredAthlete)
      if (search) {
        whereClause[Op.or] = [
          { firstName: { [Op.iLike]: `%${search}%` } },
          { lastName: { [Op.iLike]: `%${search}%` } },
        ];
      }

      const includeOptions = {
        model: Athlete,
        as: 'athlete',
        attributes: ['id', 'firstName', 'lastName', 'state'],
        required: false, // Make optional since athleteId can be null
      };

      // Get total count
      const total = await RosteredAthlete.count({
        where: whereClause,
        distinct: true,
      });

      // Get athletes
      const validSortFields = ['lastName', 'firstName', 'weightClass', 'rosterStatus', 'startDate', 'createdAt'];
      const sortField = validSortFields.includes(sortBy) ? sortBy : 'lastName';
      const order = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

      const rosteredAthletes = await RosteredAthlete.findAll({
        where: whereClause,
        include: [includeOptions],
        order: [[sortField, order]],
        limit: parseInt(limit),
        offset: offset,
      });

      res.json({
        success: true,
        data: rosteredAthletes.map(ra => ra.toJSON()),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit)),
        },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('❌ Error fetching rostered athletes:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch rostered athletes',
        message: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get a single rostered athlete by ID
   */
  async getById(req, res) {
    try {
      const { id } = req.params;

      if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({
          error: 'Valid rostered athlete ID is required',
          timestamp: new Date().toISOString(),
        });
      }

      const rosteredAthlete = await RosteredAthlete.findByPk(parseInt(id), {
        include: [{
          model: Athlete,
          as: 'athlete',
          attributes: ['id', 'firstName', 'lastName', 'state'],
          required: false,
        }],
      });

      if (!rosteredAthlete) {
        return res.status(404).json({
          error: 'Rostered athlete not found',
          timestamp: new Date().toISOString(),
        });
      }

      res.json({
        success: true,
        data: rosteredAthlete.toJSON(),
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('❌ Error fetching rostered athlete:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch rostered athlete',
        message: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Create a new rostered athlete
   */
  async create(req, res) {
    try {
      const { firstName, lastName, athleteId, weightClass, rosterStatus, startDate, notes } = req.body;

      if (!firstName || !lastName) {
        return res.status(400).json({
          error: 'First name and last name are required',
          timestamp: new Date().toISOString(),
        });
      }

      // Optionally validate athlete exists if athleteId is provided
      if (athleteId) {
        const athlete = await Athlete.findByPk(athleteId);
        if (!athlete) {
          return res.status(404).json({
            error: 'Athlete not found',
            timestamp: new Date().toISOString(),
          });
        }

        // Check if athlete is already rostered
        const existing = await RosteredAthlete.findOne({
          where: { athleteId },
        });

        if (existing) {
          return res.status(400).json({
            error: 'Athlete is already on the roster',
            timestamp: new Date().toISOString(),
          });
        }
      }

      const rosteredAthlete = await RosteredAthlete.create({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        athleteId: athleteId ? parseInt(athleteId) : null,
        weightClass: weightClass ? parseInt(weightClass) : null,
        rosterStatus: rosterStatus || 'active',
        startDate: startDate ? new Date(startDate) : null,
        notes: notes || null,
      });

      const result = await RosteredAthlete.findByPk(rosteredAthlete.id, {
        include: [{
          model: Athlete,
          as: 'athlete',
          attributes: ['id', 'firstName', 'lastName', 'state'],
          required: false,
        }],
      });

      res.status(201).json({
        success: true,
        data: result.toJSON(),
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('❌ Error creating rostered athlete:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create rostered athlete',
        message: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Update a rostered athlete
   */
  async update(req, res) {
    try {
      const { id } = req.params;
      const { firstName, lastName, athleteId, weightClass, rosterStatus, startDate, notes } = req.body;

      if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({
          error: 'Valid rostered athlete ID is required',
          timestamp: new Date().toISOString(),
        });
      }

      const rosteredAthlete = await RosteredAthlete.findByPk(parseInt(id));

      if (!rosteredAthlete) {
        return res.status(404).json({
          error: 'Rostered athlete not found',
          timestamp: new Date().toISOString(),
        });
      }

      // Update fields
      if (firstName !== undefined) {
        rosteredAthlete.firstName = firstName.trim();
      }
      if (lastName !== undefined) {
        rosteredAthlete.lastName = lastName.trim();
      }
      if (athleteId !== undefined) {
        rosteredAthlete.athleteId = athleteId ? parseInt(athleteId) : null;
      }
      if (weightClass !== undefined) {
        rosteredAthlete.weightClass = weightClass ? parseInt(weightClass) : null;
      }
      if (rosterStatus !== undefined) {
        rosteredAthlete.rosterStatus = rosterStatus;
      }
      if (startDate !== undefined) {
        rosteredAthlete.startDate = startDate ? new Date(startDate) : null;
      }
      if (notes !== undefined) {
        rosteredAthlete.notes = notes;
      }

      await rosteredAthlete.save();

      const result = await RosteredAthlete.findByPk(rosteredAthlete.id, {
        include: [{
          model: Athlete,
          as: 'athlete',
          attributes: ['id', 'firstName', 'lastName', 'state'],
          required: false,
        }],
      });

      res.json({
        success: true,
        data: result.toJSON(),
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('❌ Error updating rostered athlete:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update rostered athlete',
        message: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Render the roster index page
   */
  async renderIndex(req, res) {
    try {
      res.render('startr/roster/index', {
        currentPage: 'startr',
      });
    } catch (error) {
      console.error('Error rendering roster index:', error);
      res.status(500).render('error', { error: 'Failed to load roster page' });
    }
  }

  /**
   * Render the new rostered athlete form
   */
  async renderNew(req, res) {
    try {
      const athletes = await Athlete.findAll({
        order: [['lastName', 'ASC'], ['firstName', 'ASC']],
        attributes: ['id', 'firstName', 'lastName', 'state'],
      });

      res.render('startr/roster/new', {
        currentPage: 'startr',
        athletes: athletes,
      });
    } catch (error) {
      console.error('Error rendering new roster form:', error);
      res.status(500).render('error', { error: 'Failed to load new roster form' });
    }
  }

  /**
   * Render the edit rostered athlete form
   */
  async renderEdit(req, res) {
    try {
      const { id } = req.params;
      
      if (!id || isNaN(parseInt(id))) {
        return res.status(400).render('error', { error: 'Invalid roster ID' });
      }
      
      const rosteredAthlete = await RosteredAthlete.findByPk(parseInt(id), {
        include: [{
          model: Athlete,
          as: 'athlete',
          attributes: ['id', 'firstName', 'lastName', 'state'],
          required: false,
        }],
      });

      if (!rosteredAthlete) {
        return res.status(404).render('error', { error: 'Rostered athlete not found' });
      }

      const athletes = await Athlete.findAll({
        order: [['lastName', 'ASC'], ['firstName', 'ASC']],
        attributes: ['id', 'firstName', 'lastName', 'state'],
      });

      res.render('startr/roster/edit', {
        currentPage: 'startr',
        rosteredAthlete: rosteredAthlete.toJSON(),
        athletes: athletes,
      });
    } catch (error) {
      console.error('Error rendering edit roster form:', error);
      res.status(500).render('error', { error: 'Failed to load edit roster form' });
    }
  }

  /**
   * Render the show rostered athlete page
   */
  async renderShow(req, res) {
    try {
      const { id } = req.params;
      
      if (!id || isNaN(parseInt(id))) {
        return res.status(400).render('error', { error: 'Invalid roster ID' });
      }
      
      const rosteredAthlete = await RosteredAthlete.findByPk(parseInt(id), {
        include: [{
          model: Athlete,
          as: 'athlete',
          attributes: ['id', 'firstName', 'lastName', 'state'],
          required: false,
        }],
      });

      if (!rosteredAthlete) {
        return res.status(404).render('error', { error: 'Rostered athlete not found' });
      }

      res.render('startr/roster/show', {
        currentPage: 'startr',
        rosteredAthlete: rosteredAthlete.toJSON(),
      });
    } catch (error) {
      console.error('Error rendering roster show page:', error);
      res.status(500).render('error', { error: 'Failed to load roster athlete' });
    }
  }

  /**
   * Delete a rostered athlete
   */
  async delete(req, res) {
    try {
      const { id } = req.params;

      if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({
          error: 'Valid rostered athlete ID is required',
          timestamp: new Date().toISOString(),
        });
      }

      const rosteredAthlete = await RosteredAthlete.findByPk(parseInt(id));

      if (!rosteredAthlete) {
        return res.status(404).json({
          error: 'Rostered athlete not found',
          timestamp: new Date().toISOString(),
        });
      }

      await rosteredAthlete.destroy();

      res.json({
        success: true,
        message: 'Rostered athlete deleted successfully',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('❌ Error deleting rostered athlete:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete rostered athlete',
        message: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  }
}

module.exports = new RosteredAthleteController();

