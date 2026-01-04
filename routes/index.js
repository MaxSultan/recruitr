const express = require('express');
const router = express.Router();

// Import route modules
const athleteRoutes = require('./athletes');
const seasonRoutes = require('./seasons');
const tournamentRoutes = require('./tournaments');
const authRoutes = require('./auth');
const matchEvaluationController = require('../controllers/matchEvaluationController');
const rosteredAthleteController = require('../controllers/rosteredAthleteController');
const weeklyEvaluationController = require('../controllers/weeklyEvaluationController');

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Mount route modules
router.use('/athletes', athleteRoutes);
router.use('/seasons', seasonRoutes);
router.use('/tournament', tournamentRoutes);
router.use('/auth', authRoutes);

// Match evaluations API routes
router.get('/match-evaluations', (req, res) => matchEvaluationController.index(req, res));
router.post('/match-evaluations', (req, res) => matchEvaluationController.create(req, res));
router.put('/match-evaluations/:id', (req, res) => matchEvaluationController.update(req, res));
router.get('/match-evaluations/:id', (req, res) => matchEvaluationController.getById(req, res));

// Rostered Athletes API routes
router.get('/rostered-athletes', (req, res) => rosteredAthleteController.index(req, res));
router.post('/rostered-athletes', (req, res) => rosteredAthleteController.create(req, res));
router.get('/rostered-athletes/:id', (req, res) => rosteredAthleteController.getById(req, res));
router.put('/rostered-athletes/:id', (req, res) => rosteredAthleteController.update(req, res));
router.delete('/rostered-athletes/:id', (req, res) => rosteredAthleteController.delete(req, res));

// Weekly Evaluations API routes
router.get('/weekly-evaluations', (req, res) => weeklyEvaluationController.index(req, res));
router.post('/weekly-evaluations', (req, res) => weeklyEvaluationController.create(req, res));
router.get('/weekly-evaluations/:id', (req, res) => weeklyEvaluationController.getById(req, res));
router.put('/weekly-evaluations/:id', (req, res) => weeklyEvaluationController.update(req, res));
router.delete('/weekly-evaluations/:id', (req, res) => weeklyEvaluationController.delete(req, res));
router.get('/weekly-evaluations/scoreboard', (req, res) => weeklyEvaluationController.getScoreboard(req, res));

module.exports = router;
