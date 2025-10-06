const express = require('express');
const { body } = require('express-validator');
const pool = require('../../config/database');
const { authenticateToken, requireRole } = require('../../middleware/auth');
const { handleValidationErrors } = require('../../middleware/validation');

const router = express.Router();

// Candidate validation
const candidateValidation = [
  body('election_id').isInt().withMessage('Valid election ID is required'),
  body('name').notEmpty().withMessage('Candidate name is required'),
  body('description').notEmpty().withMessage('Candidate description is required')
];

// Get candidates for election
router.get('/election/:electionId', authenticateToken, async (req, res) => {
  try {
    const { electionId } = req.params;
    
    const [candidates] = await pool.execute(
      'SELECT * FROM candidates WHERE election_id = ?',
      [electionId]
    );

    res.json(candidates);
  } catch (error) {
    console.error('Get candidates error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create candidate (Admin only)
router.post('/', authenticateToken, requireRole(['admin']), candidateValidation, handleValidationErrors, async (req, res) => {
  try {
    const { election_id, name, description, photo_url } = req.body;

    const [result] = await pool.execute(
      'INSERT INTO candidates (election_id, name, description, photo_url) VALUES (?, ?, ?, ?)',
      [election_id, name, description, photo_url || null]
    );

    res.status(201).json({
      message: 'Candidate created successfully',
      candidate: {
        id: result.insertId,
        election_id,
        name,
        description,
        photo_url
      }
    });
  } catch (error) {
    console.error('Create candidate error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update candidate (Admin only)
router.put('/:id', authenticateToken, requireRole(['admin']), candidateValidation, handleValidationErrors, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, photo_url } = req.body;

    const [result] = await pool.execute(
      'UPDATE candidates SET name = ?, description = ?, photo_url = ? WHERE id = ?',
      [name, description, photo_url, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    res.json({ message: 'Candidate updated successfully' });
  } catch (error) {
    console.error('Update candidate error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete candidate (Admin only)
router.delete('/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.execute('DELETE FROM candidates WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    res.json({ message: 'Candidate deleted successfully' });
  } catch (error) {
    console.error('Delete candidate error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;