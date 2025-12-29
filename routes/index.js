const express = require('express');
const router = express.Router();

// Import route modules
const athleteRoutes = require('./athletes');
const seasonRoutes = require('./seasons');
const tournamentRoutes = require('./tournaments');
const authRoutes = require('./auth');
const matchEvaluationController = require('../controllers/matchEvaluationController');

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

module.exports = router;
