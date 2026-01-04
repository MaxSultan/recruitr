const { MatchEvaluation, Athlete } = require('../models');
const { Op } = require('sequelize');

class MatchEvaluationController {
  /**
   * Render the evaluations index page
   */
  async renderIndex(req, res) {
    try {
      const athletes = await Athlete.findAll({
        order: [['lastName', 'ASC'], ['firstName', 'ASC']],
        attributes: ['id', 'firstName', 'lastName', 'state'],
      });

      res.render('evaluatr/index', {
        currentPage: 'evaluatr',
        athletes: athletes,
      });
    } catch (error) {
      console.error('Error rendering evaluatr index:', error);
      res.status(500).render('error', { error: 'Failed to load evaluations page' });
    }
  }

  /**
   * Render the new evaluation form
   */
  async renderNew(req, res) {
    try {
      const athletes = await Athlete.findAll({
        order: [['lastName', 'ASC'], ['firstName', 'ASC']],
        attributes: ['id', 'firstName', 'lastName', 'state'],
      });

      res.render('evaluatr/new', {
        currentPage: 'evaluatr',
        athletes: athletes,
      });
    } catch (error) {
      console.error('Error rendering new evaluation form:', error);
      res.status(500).render('error', { error: 'Failed to load new evaluation form' });
    }
  }

  /**
   * Render the edit evaluation form
   */
  async renderEdit(req, res) {
    try {
      const { id } = req.params;
      
      if (!id || isNaN(parseInt(id))) {
        return res.status(400).render('error', { error: 'Invalid evaluation ID' });
      }
      
      const evaluation = await MatchEvaluation.findByPk(parseInt(id), {
        include: [{
          model: Athlete,
          as: 'athlete',
          attributes: ['id', 'firstName', 'lastName', 'state'],
        }],
      });

      if (!evaluation) {
        return res.status(404).render('error', { error: 'Evaluation not found' });
      }

      const athletes = await Athlete.findAll({
        order: [['lastName', 'ASC'], ['firstName', 'ASC']],
        attributes: ['id', 'firstName', 'lastName', 'state'],
      });

      const evalData = evaluation.toJSON();
      evalData.totalScore = this.calculateTotalScore(evaluation);

      res.render('evaluatr/edit', {
        currentPage: 'evaluatr',
        evaluation: evalData,
        athletes: athletes,
      });
    } catch (error) {
      console.error('Error rendering edit evaluation form:', error);
      res.status(500).render('error', { error: 'Failed to load edit evaluation form' });
    }
  }

  /**
   * Render the show evaluation page
   */
  async renderShow(req, res) {
    try {
      const { id } = req.params;
      
      if (!id || isNaN(parseInt(id))) {
        return res.status(400).render('error', { error: 'Invalid evaluation ID' });
      }
      
      const evaluation = await MatchEvaluation.findByPk(parseInt(id), {
        include: [{
          model: Athlete,
          as: 'athlete',
          attributes: ['id', 'firstName', 'lastName', 'state'],
        }],
      });

      if (!evaluation) {
        return res.status(404).render('error', { error: 'Evaluation not found' });
      }

      const evalData = evaluation.toJSON();
      evalData.totalScore = this.calculateTotalScore(evaluation);

      res.render('evaluatr/show', {
        currentPage: 'evaluatr',
        evaluation: evalData,
      });
    } catch (error) {
      console.error('Error rendering evaluation show page:', error);
      res.status(500).render('error', { error: 'Failed to load evaluation' });
    }
  }
  /**
   * Get all match evaluations with pagination, sorting, and filtering
   */
  async index(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        sortBy = 'date',
        sortOrder = 'DESC',
        athleteId,
        dateFrom,
        dateTo,
        minScore,
        maxScore,
      } = req.query;

      const offset = (parseInt(page) - 1) * parseInt(limit);
      const whereClause = {};

      // Apply filters
      if (athleteId) {
        whereClause.athleteId = parseInt(athleteId);
      }

      if (dateFrom || dateTo) {
        whereClause.date = {};
        if (dateFrom) {
          whereClause.date[Op.gte] = new Date(dateFrom);
        }
        if (dateTo) {
          whereClause.date[Op.lte] = new Date(dateTo);
        }
      }

      // Get all evaluations to calculate scores for filtering
      const allEvaluations = await MatchEvaluation.findAll({
        where: whereClause,
        include: [{
          model: Athlete,
          as: 'athlete',
          attributes: ['id', 'firstName', 'lastName', 'state'],
        }],
      });

      // Calculate total scores and filter by score range if needed
      let filteredEvaluations = allEvaluations;
      if (minScore !== undefined || maxScore !== undefined) {
        filteredEvaluations = allEvaluations.filter(evaluation => {
          const totalScore = this.calculateTotalScore(evaluation);
          if (minScore !== undefined && totalScore < parseInt(minScore)) return false;
          if (maxScore !== undefined && totalScore > parseInt(maxScore)) return false;
          return true;
        });
      }

      // Sort evaluations
      const validSortFields = ['date', 'athleteId', 'opponentName', 'createdAt'];
      const sortField = validSortFields.includes(sortBy) ? sortBy : 'date';
      const order = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

      if (sortField === 'athleteId') {
        filteredEvaluations.sort((a, b) => {
          const aName = `${a.athlete?.firstName || ''} ${a.athlete?.lastName || ''}`.trim();
          const bName = `${b.athlete?.firstName || ''} ${b.athlete?.lastName || ''}`.trim();
          return order === 'ASC' ? aName.localeCompare(bName) : bName.localeCompare(aName);
        });
      } else {
        filteredEvaluations.sort((a, b) => {
          const aVal = a[sortField];
          const bVal = b[sortField];
          if (order === 'ASC') {
            return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
          } else {
            return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
          }
        });
      }

      // Paginate
      const total = filteredEvaluations.length;
      const evaluations = filteredEvaluations.slice(offset, offset + parseInt(limit));

      // Add calculated total score to each evaluation
      const evaluationsWithScores = evaluations.map(evaluation => {
        const evalData = evaluation.toJSON();
        evalData.totalScore = this.calculateTotalScore(evaluation);
        return evalData;
      });

      res.json({
        success: true,
        data: evaluationsWithScores,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit)),
        },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('❌ Error fetching match evaluations:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch match evaluations',
        message: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get a single match evaluation by ID
   */
  async getById(req, res) {
    try {
      const { id } = req.params;

      if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({
          error: 'Valid evaluation ID is required',
          timestamp: new Date().toISOString(),
        });
      }

      const evaluation = await MatchEvaluation.findByPk(parseInt(id), {
        include: [{
          model: Athlete,
          as: 'athlete',
          attributes: ['id', 'firstName', 'lastName', 'state'],
        }],
      });

      if (!evaluation) {
        return res.status(404).json({
          error: 'Match evaluation not found',
          timestamp: new Date().toISOString(),
        });
      }

      const evalData = evaluation.toJSON();
      evalData.totalScore = this.calculateTotalScore(evaluation);

      res.json({
        success: true,
        data: evalData,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('❌ Error fetching match evaluation:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch match evaluation',
        message: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Create a new match evaluation
   */
  async create(req, res) {
    try {
      const evaluationData = req.body;

      // Validate required fields
      if (!evaluationData.athleteId) {
        return res.status(400).json({
          error: 'Athlete ID is required',
          timestamp: new Date().toISOString(),
        });
      }

      if (!evaluationData.date) {
        return res.status(400).json({
          error: 'Date is required',
          timestamp: new Date().toISOString(),
        });
      }

      if (!evaluationData.opponentName) {
        return res.status(400).json({
          error: 'Opponent name is required',
          timestamp: new Date().toISOString(),
        });
      }

      // Validate athlete exists
      const athlete = await Athlete.findByPk(parseInt(evaluationData.athleteId));
      if (!athlete) {
        return res.status(404).json({
          error: 'Athlete not found',
          timestamp: new Date().toISOString(),
        });
      }

      // Create evaluation
      const evaluation = await MatchEvaluation.create({
        athleteId: parseInt(evaluationData.athleteId),
        date: new Date(evaluationData.date),
        opponentName: evaluationData.opponentName.trim(),
        frameAndGrowth: parseInt(evaluationData.frameAndGrowth) || 0,
        balanceAndHips: parseInt(evaluationData.balanceAndHips) || 0,
        athleticism: parseInt(evaluationData.athleticism) || 0,
        strengthForSize: parseInt(evaluationData.strengthForSize) || 0,
        thirdPeriodOutput: parseInt(evaluationData.thirdPeriodOutput) || 0,
        recovery: parseInt(evaluationData.recovery) || 0,
        shotVolume: parseInt(evaluationData.shotVolume) || 0,
        stanceAndMotion: parseInt(evaluationData.stanceAndMotion) || 0,
        handFighting: parseInt(evaluationData.handFighting) || 0,
        goToSkill: parseInt(evaluationData.goToSkill) || 0,
        defense: parseInt(evaluationData.defense) || 0,
        adjustments: parseInt(evaluationData.adjustments) || 0,
        situationalIQ: parseInt(evaluationData.situationalIQ) || 0,
        riskManagement: parseInt(evaluationData.riskManagement) || 0,
        takesCoaching: parseInt(evaluationData.takesCoaching) || 0,
        bodyLanguage: parseInt(evaluationData.bodyLanguage) || 0,
        workEthic: parseInt(evaluationData.workEthic) || 0,
        accountability: parseInt(evaluationData.accountability) || 0,
        scheduleStrength: parseInt(evaluationData.scheduleStrength) || 0,
        lossQuality: parseInt(evaluationData.lossQuality) || 0,
        notes: evaluationData.notes ? evaluationData.notes.substring(0, 500) : null,
        additionalModifiers: parseInt(evaluationData.additionalModifiers) || 0,
      });

      const evalData = evaluation.toJSON();
      evalData.totalScore = this.calculateTotalScore(evaluation);

      console.log(`✅ Created match evaluation for athlete ${evaluationData.athleteId}`);

      res.status(201).json({
        success: true,
        data: evalData,
        message: 'Match evaluation created successfully',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('❌ Error creating match evaluation:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create match evaluation',
        message: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Update an existing match evaluation
   */
  async update(req, res) {
    try {
      const { id } = req.params;
      const evaluationData = req.body;

      if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({
          error: 'Valid evaluation ID is required',
          timestamp: new Date().toISOString(),
        });
      }

      const evaluation = await MatchEvaluation.findByPk(parseInt(id));

      if (!evaluation) {
        return res.status(404).json({
          error: 'Match evaluation not found',
          timestamp: new Date().toISOString(),
        });
      }

      // Update fields
      const updateData = {};
      if (evaluationData.athleteId !== undefined) updateData.athleteId = parseInt(evaluationData.athleteId);
      if (evaluationData.date !== undefined) updateData.date = new Date(evaluationData.date);
      if (evaluationData.opponentName !== undefined) updateData.opponentName = evaluationData.opponentName.trim();
      if (evaluationData.frameAndGrowth !== undefined) updateData.frameAndGrowth = parseInt(evaluationData.frameAndGrowth) || 0;
      if (evaluationData.balanceAndHips !== undefined) updateData.balanceAndHips = parseInt(evaluationData.balanceAndHips) || 0;
      if (evaluationData.athleticism !== undefined) updateData.athleticism = parseInt(evaluationData.athleticism) || 0;
      if (evaluationData.strengthForSize !== undefined) updateData.strengthForSize = parseInt(evaluationData.strengthForSize) || 0;
      if (evaluationData.thirdPeriodOutput !== undefined) updateData.thirdPeriodOutput = parseInt(evaluationData.thirdPeriodOutput) || 0;
      if (evaluationData.recovery !== undefined) updateData.recovery = parseInt(evaluationData.recovery) || 0;
      if (evaluationData.shotVolume !== undefined) updateData.shotVolume = parseInt(evaluationData.shotVolume) || 0;
      if (evaluationData.stanceAndMotion !== undefined) updateData.stanceAndMotion = parseInt(evaluationData.stanceAndMotion) || 0;
      if (evaluationData.handFighting !== undefined) updateData.handFighting = parseInt(evaluationData.handFighting) || 0;
      if (evaluationData.goToSkill !== undefined) updateData.goToSkill = parseInt(evaluationData.goToSkill) || 0;
      if (evaluationData.defense !== undefined) updateData.defense = parseInt(evaluationData.defense) || 0;
      if (evaluationData.adjustments !== undefined) updateData.adjustments = parseInt(evaluationData.adjustments) || 0;
      if (evaluationData.situationalIQ !== undefined) updateData.situationalIQ = parseInt(evaluationData.situationalIQ) || 0;
      if (evaluationData.riskManagement !== undefined) updateData.riskManagement = parseInt(evaluationData.riskManagement) || 0;
      if (evaluationData.takesCoaching !== undefined) updateData.takesCoaching = parseInt(evaluationData.takesCoaching) || 0;
      if (evaluationData.bodyLanguage !== undefined) updateData.bodyLanguage = parseInt(evaluationData.bodyLanguage) || 0;
      if (evaluationData.workEthic !== undefined) updateData.workEthic = parseInt(evaluationData.workEthic) || 0;
      if (evaluationData.accountability !== undefined) updateData.accountability = parseInt(evaluationData.accountability) || 0;
      if (evaluationData.scheduleStrength !== undefined) updateData.scheduleStrength = parseInt(evaluationData.scheduleStrength) || 0;
      if (evaluationData.lossQuality !== undefined) updateData.lossQuality = parseInt(evaluationData.lossQuality) || 0;
      if (evaluationData.notes !== undefined) updateData.notes = evaluationData.notes ? evaluationData.notes.substring(0, 500) : null;
      if (evaluationData.additionalModifiers !== undefined) updateData.additionalModifiers = parseInt(evaluationData.additionalModifiers) || 0;

      await evaluation.update(updateData);

      const evalData = evaluation.toJSON();
      evalData.totalScore = this.calculateTotalScore(evaluation);

      console.log(`✅ Updated match evaluation ${id}`);

      res.json({
        success: true,
        data: evalData,
        message: 'Match evaluation updated successfully',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('❌ Error updating match evaluation:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update match evaluation',
        message: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Calculate total score from all rubric categories
   */
  calculateTotalScore(evaluation) {
    const scores = [
      evaluation.frameAndGrowth || 0,
      evaluation.balanceAndHips || 0,
      evaluation.athleticism || 0,
      evaluation.strengthForSize || 0,
      evaluation.thirdPeriodOutput || 0,
      evaluation.recovery || 0,
      evaluation.shotVolume || 0,
      evaluation.stanceAndMotion || 0,
      evaluation.handFighting || 0,
      evaluation.goToSkill || 0,
      evaluation.defense || 0,
      evaluation.adjustments || 0,
      evaluation.situationalIQ || 0,
      evaluation.riskManagement || 0,
      evaluation.takesCoaching || 0,
      evaluation.bodyLanguage || 0,
      evaluation.workEthic || 0,
      evaluation.accountability || 0,
      evaluation.scheduleStrength || 0,
      evaluation.lossQuality || 0,
    ];

    const baseScore = scores.reduce((sum, score) => sum + score, 0);
    const modifiers = evaluation.additionalModifiers || 0;
    return baseScore + modifiers;
  }
}

module.exports = new MatchEvaluationController();

