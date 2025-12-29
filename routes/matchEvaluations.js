const express = require('express');
const router = express.Router();
const matchEvaluationController = require('../controllers/matchEvaluationController');
const { Athlete, MatchEvaluation } = require('../models');

// View routes (render EJS templates)
router.get('/', async (req, res) => {
  try {
    // Get athletes for filter dropdown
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
});

router.get('/new', async (req, res) => {
  try {
    // Get athletes for dropdown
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
});

// Must come before /:id route to match first
router.get('/:id/edit', async (req, res) => {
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

    // Get athletes for dropdown
    const athletes = await Athlete.findAll({
      order: [['lastName', 'ASC'], ['firstName', 'ASC']],
      attributes: ['id', 'firstName', 'lastName', 'state'],
    });

    const evalData = evaluation.toJSON();
    evalData.totalScore = matchEvaluationController.calculateTotalScore(evaluation);

    res.render('evaluatr/edit', {
      currentPage: 'evaluatr',
      evaluation: evalData,
      athletes: athletes,
    });
  } catch (error) {
    console.error('Error rendering edit evaluation form:', error);
    res.status(500).render('error', { error: 'Failed to load edit evaluation form' });
  }
});

// Show evaluation page (must come after /:id/edit)
router.get('/:id', async (req, res) => {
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
    evalData.totalScore = matchEvaluationController.calculateTotalScore(evaluation);

    res.render('evaluatr/show', {
      currentPage: 'evaluatr',
      evaluation: evalData,
    });
  } catch (error) {
    console.error('Error rendering evaluation show page:', error);
    res.status(500).render('error', { error: 'Failed to load evaluation' });
  }
});

// Form submission routes
router.post('/', async (req, res) => {
  try {
    // Check if this is an update (has _method = PUT)
    if (req.body._method === 'PUT' && req.body.id) {
      req.params.id = req.body.id;
      
      // Create a response wrapper that redirects on success
      const redirectRes = {
        status: (code) => ({
          json: (data) => {
            if (code < 400) {
              res.redirect('/evaluatr');
            } else {
              res.status(code).render('error', { error: data.error || 'Failed to update evaluation' });
            }
          },
        }),
        json: (data) => {
          if (data.success) {
            res.redirect('/evaluatr');
          } else {
            res.status(400).render('error', { error: data.error || 'Failed to update evaluation' });
          }
        },
      };
      
      await matchEvaluationController.update(req, redirectRes);
    } else {
      // Create new evaluation
      const redirectRes = {
        status: (code) => ({
          json: (data) => {
            if (code === 201 || code < 400) {
              res.redirect('/evaluatr');
            } else {
              res.status(code).render('error', { error: data.error || 'Failed to create evaluation' });
            }
          },
        }),
        json: (data) => {
          if (data.success) {
            res.redirect('/evaluatr');
          } else {
            res.status(400).render('error', { error: data.error || 'Failed to create evaluation' });
          }
        },
      };
      
      await matchEvaluationController.create(req, redirectRes);
    }
  } catch (error) {
    console.error('Error saving evaluation:', error);
    res.status(500).render('error', { error: 'Failed to save evaluation: ' + error.message });
  }
});

module.exports = router;

