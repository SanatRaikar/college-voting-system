const express = require('express');
const { body } = require('express-validator');
const pool = require('../../config/database');
const { authenticateToken, requireRole } = require('../../middleware/auth');
const { handleValidationErrors } = require('../../middleware/validation');

const router = express.Router();

// Get all candidates (Admin view)
router.get('/', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const [candidates] = await pool.execute(`
      SELECT c.*, e.title as election_title 
      FROM candidates c 
      LEFT JOIN elections e ON c.election_id = e.id 
      ORDER BY c.created_at DESC
    `);
    res.json(candidates);
  } catch (error) {
    console.error('Get all candidates error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;