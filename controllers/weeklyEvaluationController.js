const { WeeklyEvaluation, RosteredAthlete, Athlete } = require('../models');
const { Op } = require('sequelize');

class WeeklyEvaluationController {
  /**
   * Calculate total score for a weekly evaluation
   */
  calculateTotalScore(evaluation) {
    const evalData = evaluation.toJSON ? evaluation.toJSON() : evaluation;
    
    // Section 1: Daily Standards (max +5 per practice)
    // These are already calculated scores, so we just sum them
    const section1Score = (evalData.practiceAttendanceScore || 0) +
                         (evalData.effortScore || 0) +
                         (evalData.conditioningFinishScore || 0) +
                         (evalData.focusScore || 0) +
                         (evalData.weightDisciplineScore || 0);

    // Section 2: Match Margins (max +10 per match)
    const section2Score = ((evalData.firstTakedownCount || 0) * 2) +
                         ((evalData.noFreePointsCount || 0) * 2) +
                         ((evalData.escapeUnder10Count || 0) * 2) +
                         ((evalData.rideOver30Count || 0) * 2) +
                         ((evalData.boundaryControlCount || 0) * 1) +
                         ((evalData.penaltyFreeCount || 0) * 1);

    // Section 3: Negatives
    const section3Score = ((evalData.missedWeightCount || 0) * -5) +
                         ((evalData.teamRuleViolationCount || 0) * -3) +
                         ((evalData.backingToEdgeCount || 0) * -2) +
                         ((evalData.lazyShotFromSpaceCount || 0) * -2) +
                         ((evalData.unforcedStallCallCount || 0) * -2) +
                         ((evalData.quittingPositionCount || 0) * -3);

    // Section 4: Weekly Grind Points
    const section4Score = ((evalData.winsWrestleOffCount || 0) * 3) +
                         ((evalData.bonusPointWinCount || 0) * 2) +
                         ((evalData.lateMatchComebackCount || 0) * 3) +
                         ((evalData.teamFirstBehaviorCount || 0) * 1) +
                         ((evalData.filmCorrectionAppliedCount || 0) * 2);

    return section1Score + section2Score + section3Score + section4Score;
  }

  /**
   * Get all weekly evaluations with pagination, sorting, and filtering
   */
  async index(req, res) {
    try {
      const {
        page = 1,
        limit = 100,
        sortBy = 'totalScore',
        sortOrder = 'DESC',
        weekStartDate,
        rosteredAthleteId,
        minScore,
        maxScore,
      } = req.query;

      const offset = (parseInt(page) - 1) * parseInt(limit);
      const whereClause = {};

      // Apply filters
      if (weekStartDate) {
        whereClause.weekStartDate = weekStartDate;
      }

      if (rosteredAthleteId) {
        whereClause.rosteredAthleteId = parseInt(rosteredAthleteId);
      }

      // Get all evaluations to calculate scores for filtering
      const allEvaluations = await WeeklyEvaluation.findAll({
        where: whereClause,
        include: [{
          model: RosteredAthlete,
          as: 'rosteredAthlete',
          include: [{
            model: Athlete,
            as: 'athlete',
            attributes: ['id', 'firstName', 'lastName', 'state'],
          }],
        }],
      });

      // Calculate total scores and filter by score range if needed
      let filteredEvaluations = allEvaluations.map(evaluation => {
        const evalData = evaluation.toJSON();
        evalData.totalScore = this.calculateTotalScore(evaluation);
        return { evaluation: evaluation, data: evalData };
      });

      if (minScore !== undefined || maxScore !== undefined) {
        filteredEvaluations = filteredEvaluations.filter(item => {
          const totalScore = item.data.totalScore;
          if (minScore !== undefined && totalScore < parseInt(minScore)) return false;
          if (maxScore !== undefined && totalScore > parseInt(maxScore)) return false;
          return true;
        });
      }

      // Sort evaluations
      const validSortFields = ['totalScore', 'weekStartDate', 'weightClass', 'lastName'];
      const sortField = validSortFields.includes(sortBy) ? sortBy : 'totalScore';
      const order = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

      if (sortField === 'lastName' || sortField === 'weightClass') {
        filteredEvaluations.sort((a, b) => {
          const aVal = sortField === 'lastName' 
            ? `${a.data.rosteredAthlete?.lastName || ''} ${a.data.rosteredAthlete?.firstName || ''}`.trim()
            : a.data.rosteredAthlete?.weightClass || 0;
          const bVal = sortField === 'lastName'
            ? `${b.data.rosteredAthlete?.lastName || ''} ${b.data.rosteredAthlete?.firstName || ''}`.trim()
            : b.data.rosteredAthlete?.weightClass || 0;
          if (order === 'ASC') {
            return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
          } else {
            return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
          }
        });
      } else {
        filteredEvaluations.sort((a, b) => {
          const aVal = a.data[sortField];
          const bVal = b.data[sortField];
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

      res.json({
        success: true,
        data: evaluations.map(item => item.data),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit)),
        },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('❌ Error fetching weekly evaluations:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch weekly evaluations',
        message: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get a single weekly evaluation by ID
   */
  async getById(req, res) {
    try {
      const { id } = req.params;

      if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({
          error: 'Valid weekly evaluation ID is required',
          timestamp: new Date().toISOString(),
        });
      }

      const evaluation = await WeeklyEvaluation.findByPk(parseInt(id), {
        include: [{
          model: RosteredAthlete,
          as: 'rosteredAthlete',
          include: [{
            model: Athlete,
            as: 'athlete',
            attributes: ['id', 'firstName', 'lastName', 'state'],
          }],
        }],
      });

      if (!evaluation) {
        return res.status(404).json({
          error: 'Weekly evaluation not found',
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
      console.error('❌ Error fetching weekly evaluation:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch weekly evaluation',
        message: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Create a new weekly evaluation
   */
  async create(req, res) {
    try {
      const evaluationData = req.body;

      if (!evaluationData.rosteredAthleteId) {
        return res.status(400).json({
          error: 'Rostered athlete ID is required',
          timestamp: new Date().toISOString(),
        });
      }

      if (!evaluationData.weekStartDate) {
        return res.status(400).json({
          error: 'Week start date is required',
          timestamp: new Date().toISOString(),
        });
      }

      // Validate rostered athlete exists
      const rosteredAthlete = await RosteredAthlete.findByPk(evaluationData.rosteredAthleteId);
      if (!rosteredAthlete) {
        return res.status(404).json({
          error: 'Rostered athlete not found',
          timestamp: new Date().toISOString(),
        });
      }

      // Check if evaluation already exists for this athlete and week
      const existing = await WeeklyEvaluation.findOne({
        where: {
          rosteredAthleteId: evaluationData.rosteredAthleteId,
          weekStartDate: evaluationData.weekStartDate,
        },
      });

      if (existing) {
        return res.status(400).json({
          error: 'Weekly evaluation already exists for this athlete and week',
          timestamp: new Date().toISOString(),
        });
      }

      // Helper function to safely parse integer values, preserving negative numbers and 0
      const parseValue = (value) => {
        if (value === null || value === undefined || value === '') return 0;
        const parsed = parseInt(value, 10);
        return isNaN(parsed) ? 0 : parsed;
      };

      // Create evaluation
      const evaluation = await WeeklyEvaluation.create({
        rosteredAthleteId: evaluationData.rosteredAthleteId,
        weekStartDate: evaluationData.weekStartDate,
        practicesCount: parseValue(evaluationData.practicesCount),
        practiceAttendanceScore: parseValue(evaluationData.practiceAttendanceScore),
        effortScore: parseValue(evaluationData.effortScore),
        conditioningFinishScore: parseValue(evaluationData.conditioningFinishScore),
        focusScore: parseValue(evaluationData.focusScore),
        weightDisciplineScore: parseValue(evaluationData.weightDisciplineScore),
        matchesCount: parseValue(evaluationData.matchesCount),
        firstTakedownCount: parseValue(evaluationData.firstTakedownCount),
        noFreePointsCount: parseValue(evaluationData.noFreePointsCount),
        escapeUnder10Count: parseValue(evaluationData.escapeUnder10Count),
        rideOver30Count: parseValue(evaluationData.rideOver30Count),
        boundaryControlCount: parseValue(evaluationData.boundaryControlCount),
        penaltyFreeCount: parseValue(evaluationData.penaltyFreeCount),
        missedWeightCount: parseValue(evaluationData.missedWeightCount),
        teamRuleViolationCount: parseValue(evaluationData.teamRuleViolationCount),
        backingToEdgeCount: parseValue(evaluationData.backingToEdgeCount),
        lazyShotFromSpaceCount: parseValue(evaluationData.lazyShotFromSpaceCount),
        unforcedStallCallCount: parseValue(evaluationData.unforcedStallCallCount),
        quittingPositionCount: parseValue(evaluationData.quittingPositionCount),
        winsWrestleOffCount: parseValue(evaluationData.winsWrestleOffCount),
        bonusPointWinCount: parseValue(evaluationData.bonusPointWinCount),
        lateMatchComebackCount: parseValue(evaluationData.lateMatchComebackCount),
        teamFirstBehaviorCount: parseValue(evaluationData.teamFirstBehaviorCount),
        filmCorrectionAppliedCount: parseValue(evaluationData.filmCorrectionAppliedCount),
        notes: evaluationData.notes || null,
      });

      // Calculate and update total score
      const totalScore = this.calculateTotalScore(evaluation);
      evaluation.totalScore = totalScore;
      await evaluation.save();

      const result = await WeeklyEvaluation.findByPk(evaluation.id, {
        include: [{
          model: RosteredAthlete,
          as: 'rosteredAthlete',
          include: [{
            model: Athlete,
            as: 'athlete',
            attributes: ['id', 'firstName', 'lastName', 'state'],
          }],
        }],
      });

      const evalData = result.toJSON();
      evalData.totalScore = this.calculateTotalScore(result);

      res.status(201).json({
        success: true,
        data: evalData,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('❌ Error creating weekly evaluation:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create weekly evaluation',
        message: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Update a weekly evaluation
   */
  async update(req, res) {
    try {
      const { id } = req.params;
      const evaluationData = req.body;

      if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({
          error: 'Valid weekly evaluation ID is required',
          timestamp: new Date().toISOString(),
        });
      }

      const evaluation = await WeeklyEvaluation.findByPk(parseInt(id));

      if (!evaluation) {
        return res.status(404).json({
          error: 'Weekly evaluation not found',
          timestamp: new Date().toISOString(),
        });
      }

      // Helper function to safely parse integer values, preserving negative numbers and 0
      const parseValue = (value) => {
        if (value === null || value === undefined || value === '') return 0;
        const parsed = parseInt(value, 10);
        return isNaN(parsed) ? 0 : parsed;
      };

      // Update all fields
      Object.keys(evaluationData).forEach(key => {
        if (evaluationData[key] !== undefined && key !== 'id' && key !== 'rosteredAthleteId') {
          // Parse numeric fields to handle negative numbers correctly
          const numericFields = [
            'practicesCount', 'practiceAttendanceScore', 'effortScore', 'conditioningFinishScore',
            'focusScore', 'weightDisciplineScore', 'matchesCount', 'firstTakedownCount',
            'noFreePointsCount', 'escapeUnder10Count', 'rideOver30Count', 'boundaryControlCount',
            'penaltyFreeCount', 'missedWeightCount', 'teamRuleViolationCount', 'backingToEdgeCount',
            'lazyShotFromSpaceCount', 'unforcedStallCallCount', 'quittingPositionCount',
            'winsWrestleOffCount', 'bonusPointWinCount', 'lateMatchComebackCount',
            'teamFirstBehaviorCount', 'filmCorrectionAppliedCount', 'totalScore'
          ];
          
          if (numericFields.includes(key)) {
            evaluation[key] = parseValue(evaluationData[key]);
          } else {
            evaluation[key] = evaluationData[key];
          }
        }
      });

      // Recalculate total score
      const totalScore = this.calculateTotalScore(evaluation);
      evaluation.totalScore = totalScore;

      await evaluation.save();

      const result = await WeeklyEvaluation.findByPk(evaluation.id, {
        include: [{
          model: RosteredAthlete,
          as: 'rosteredAthlete',
          include: [{
            model: Athlete,
            as: 'athlete',
            attributes: ['id', 'firstName', 'lastName', 'state'],
          }],
        }],
      });

      const evalData = result.toJSON();
      evalData.totalScore = this.calculateTotalScore(result);

      res.json({
        success: true,
        data: evalData,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('❌ Error updating weekly evaluation:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update weekly evaluation',
        message: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Delete a weekly evaluation
   */
  async delete(req, res) {
    try {
      const { id } = req.params;

      if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({
          error: 'Valid weekly evaluation ID is required',
          timestamp: new Date().toISOString(),
        });
      }

      const evaluation = await WeeklyEvaluation.findByPk(parseInt(id));

      if (!evaluation) {
        return res.status(404).json({
          error: 'Weekly evaluation not found',
          timestamp: new Date().toISOString(),
        });
      }

      await evaluation.destroy();

      res.json({
        success: true,
        message: 'Weekly evaluation deleted successfully',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('❌ Error deleting weekly evaluation:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete weekly evaluation',
        message: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Helper function to get week start date (Monday)
   */
  getWeekStartDate(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    const monday = new Date(d.setDate(diff));
    return monday.toISOString().split('T')[0];
  }

  /**
   * Render the scoreboard index page
   */
  async renderIndex(req, res) {
    try {
      const { weekStartDate } = req.query;
      
      // Default to current week if not specified
      const defaultWeek = weekStartDate || this.getWeekStartDate(new Date());
      
      const rosteredAthletes = await RosteredAthlete.findAll({
        include: [{
          model: Athlete,
          as: 'athlete',
          attributes: ['id', 'firstName', 'lastName', 'state'],
          required: false,
        }],
        order: [['lastName', 'ASC']],
      });

      res.render('startr/index', {
        currentPage: 'startr',
        weekStartDate: defaultWeek,
        rosteredAthletes: rosteredAthletes.map(ra => ra.toJSON()),
      });
    } catch (error) {
      console.error('Error rendering scoreboard index:', error);
      res.status(500).render('error', { error: 'Failed to load scoreboard' });
    }
  }

  /**
   * Render the new weekly evaluation form
   */
  async renderNew(req, res) {
    try {
      const { rosteredAthleteId, weekStartDate } = req.query;
      
      const rosteredAthletes = await RosteredAthlete.findAll({
        include: [{
          model: Athlete,
          as: 'athlete',
          attributes: ['id', 'firstName', 'lastName', 'state'],
          required: false,
        }],
        order: [['lastName', 'ASC']],
      });

      const defaultWeek = weekStartDate || this.getWeekStartDate(new Date());

      res.render('startr/evaluations/new', {
        currentPage: 'startr',
        rosteredAthletes: rosteredAthletes.map(ra => ra.toJSON()),
        selectedRosteredAthleteId: rosteredAthleteId ? parseInt(rosteredAthleteId) : null,
        weekStartDate: defaultWeek,
      });
    } catch (error) {
      console.error('Error rendering new evaluation form:', error);
      res.status(500).render('error', { error: 'Failed to load new evaluation form' });
    }
  }

  /**
   * Render the edit weekly evaluation form
   */
  async renderEdit(req, res) {
    try {
      const { id } = req.params;
      
      if (!id || isNaN(parseInt(id))) {
        return res.status(400).render('error', { error: 'Invalid evaluation ID' });
      }
      
      const evaluation = await WeeklyEvaluation.findByPk(parseInt(id), {
        include: [{
          model: RosteredAthlete,
          as: 'rosteredAthlete',
          include: [{
            model: Athlete,
            as: 'athlete',
            attributes: ['id', 'firstName', 'lastName', 'state'],
          }],
        }],
      });

      if (!evaluation) {
        return res.status(404).render('error', { error: 'Weekly evaluation not found' });
      }

      const evalData = evaluation.toJSON();
      evalData.totalScore = this.calculateTotalScore(evaluation);

      res.render('startr/evaluations/edit', {
        currentPage: 'startr',
        evaluation: evalData,
      });
    } catch (error) {
      console.error('Error rendering edit evaluation form:', error);
      res.status(500).render('error', { error: 'Failed to load edit evaluation form' });
    }
  }

  /**
   * Render the show weekly evaluation page
   */
  async renderShow(req, res) {
    try {
      const { id } = req.params;
      
      if (!id || isNaN(parseInt(id))) {
        return res.status(400).render('error', { error: 'Invalid evaluation ID' });
      }
      
      const evaluation = await WeeklyEvaluation.findByPk(parseInt(id), {
        include: [{
          model: RosteredAthlete,
          as: 'rosteredAthlete',
          include: [{
            model: Athlete,
            as: 'athlete',
            attributes: ['id', 'firstName', 'lastName', 'state'],
          }],
        }],
      });

      if (!evaluation) {
        return res.status(404).render('error', { error: 'Weekly evaluation not found' });
      }

      const evalData = evaluation.toJSON();
      evalData.totalScore = this.calculateTotalScore(evaluation);

      res.render('startr/evaluations/show', {
        currentPage: 'startr',
        evaluation: evalData,
      });
    } catch (error) {
      console.error('Error rendering evaluation show page:', error);
      res.status(500).render('error', { error: 'Failed to load evaluation' });
    }
  }

  /**
   * Get scoreboard for a specific week
   */
  async getScoreboard(req, res) {
    try {
      const { weekStartDate } = req.query;

      if (!weekStartDate) {
        return res.status(400).json({
          error: 'Week start date is required',
          timestamp: new Date().toISOString(),
        });
      }

      const evaluations = await WeeklyEvaluation.findAll({
        where: {
          weekStartDate: weekStartDate,
        },
        include: [{
          model: RosteredAthlete,
          as: 'rosteredAthlete',
          include: [{
            model: Athlete,
            as: 'athlete',
            attributes: ['id', 'firstName', 'lastName', 'state'],
          }],
        }],
        order: [['totalScore', 'DESC']],
      });

      const scoreboard = evaluations.map(evaluation => {
        const evalData = evaluation.toJSON();
        evalData.totalScore = this.calculateTotalScore(evaluation);
        return evalData;
      });

      res.json({
        success: true,
        data: scoreboard,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('❌ Error fetching scoreboard:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch scoreboard',
        message: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  }
}

module.exports = new WeeklyEvaluationController();

