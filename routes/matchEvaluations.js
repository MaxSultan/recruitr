const express = require('express');
const router = express.Router();
const matchEvaluationController = require('../controllers/matchEvaluationController');

// View routes (render EJS templates)
router.get('/', (req, res) => matchEvaluationController.renderIndex(req, res));
router.get('/new', (req, res) => matchEvaluationController.renderNew(req, res));
router.get('/:id/edit', (req, res) => matchEvaluationController.renderEdit(req, res));
router.get('/:id', (req, res) => matchEvaluationController.renderShow(req, res));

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

