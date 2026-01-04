const express = require('express');
const router = express.Router();
const rosteredAthleteController = require('../controllers/rosteredAthleteController');
const weeklyEvaluationController = require('../controllers/weeklyEvaluationController');

// ============================================
// ROSTERED ATHLETE VIEW ROUTES
// ============================================

router.get('/roster', (req, res) => rosteredAthleteController.renderIndex(req, res));
router.get('/roster/new', (req, res) => rosteredAthleteController.renderNew(req, res));
router.get('/roster/:id/edit', (req, res) => rosteredAthleteController.renderEdit(req, res));
router.get('/roster/:id', (req, res) => rosteredAthleteController.renderShow(req, res));

// ============================================
// WEEKLY EVALUATION VIEW ROUTES
// ============================================

router.get('/', (req, res) => weeklyEvaluationController.renderIndex(req, res));
router.get('/evaluations/new', (req, res) => weeklyEvaluationController.renderNew(req, res));
router.get('/evaluations/:id/edit', (req, res) => weeklyEvaluationController.renderEdit(req, res));
router.get('/evaluations/:id', (req, res) => weeklyEvaluationController.renderShow(req, res));

// ============================================
// FORM SUBMISSION ROUTES
// ============================================

// Create/Update rostered athlete
router.post('/roster', async (req, res) => {
  try {
    if (req.body._method === 'PUT' && req.body.id) {
      req.params.id = req.body.id;
      const redirectRes = {
        status: (code) => ({
          json: (data) => {
            if (code < 400) {
              res.redirect('/startr/roster');
            } else {
              res.status(code).render('error', { error: data.error || 'Failed to update rostered athlete' });
            }
          },
        }),
        json: (data) => {
          if (data.success) {
            res.redirect('/startr/roster');
          } else {
            res.status(400).render('error', { error: data.error || 'Failed to update rostered athlete' });
          }
        },
      };
      await rosteredAthleteController.update(req, redirectRes);
    } else {
      const redirectRes = {
        status: (code) => ({
          json: (data) => {
            if (code === 201 || code < 400) {
              res.redirect('/startr/roster');
            } else {
              res.status(code).render('error', { error: data.error || 'Failed to create rostered athlete' });
            }
          },
        }),
        json: (data) => {
          if (data.success) {
            res.redirect('/startr/roster');
          } else {
            res.status(400).render('error', { error: data.error || 'Failed to create rostered athlete' });
          }
        },
      };
      await rosteredAthleteController.create(req, redirectRes);
    }
  } catch (error) {
    console.error('Error saving rostered athlete:', error);
    res.status(500).render('error', { error: 'Failed to save rostered athlete: ' + error.message });
  }
});

// Create/Update weekly evaluation
router.post('/evaluations', async (req, res) => {
  try {
    if (req.body._method === 'PUT' && req.body.id) {
      req.params.id = req.body.id;
      const redirectRes = {
        status: (code) => ({
          json: (data) => {
            if (code < 400) {
              res.redirect('/startr');
            } else {
              res.status(code).render('error', { error: data.error || 'Failed to update evaluation' });
            }
          },
        }),
        json: (data) => {
          if (data.success) {
            res.redirect('/startr');
          } else {
            res.status(400).render('error', { error: data.error || 'Failed to update evaluation' });
          }
        },
      };
      await weeklyEvaluationController.update(req, redirectRes);
    } else {
      const redirectRes = {
        status: (code) => ({
          json: (data) => {
            if (code === 201 || code < 400) {
              res.redirect('/startr');
            } else {
              res.status(code).render('error', { error: data.error || 'Failed to create evaluation' });
            }
          },
        }),
        json: (data) => {
          if (data.success) {
            res.redirect('/startr');
          } else {
            res.status(400).render('error', { error: data.error || 'Failed to create evaluation' });
          }
        },
      };
      await weeklyEvaluationController.create(req, redirectRes);
    }
  } catch (error) {
    console.error('Error saving weekly evaluation:', error);
    res.status(500).render('error', { error: 'Failed to save evaluation: ' + error.message });
  }
});

module.exports = router;

