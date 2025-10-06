const express = require('express');
const { body } = require('express-validator');
const pool = require('../../config/database');
const { authenticateToken, requireRole } = require('../../middleware/auth');
const { handleValidationErrors } = require('../../middleware/validation');

const router = express.Router();

// Election validation
const electionValidation = [
  body('title').notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('start_date').isISO8601().withMessage('Valid start date is required'),
  body('end_date').isISO8601().withMessage('Valid end date is required')
];

// Get all elections (Admin only)
router.get('/', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const [elections] = await pool.execute(`
      SELECT e.*, u.full_name as created_by_name 
      FROM elections e 
      LEFT JOIN users u ON e.created_by = u.id 
      ORDER BY e.created_at DESC
    `);
    res.json(elections);
  } catch (error) {
    console.error('Get elections error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get active elections (Students)
router.get('/active', authenticateToken, async (req, res) => {
  try {
    const [elections] = await pool.execute(`
      SELECT * FROM elections 
      WHERE status = 'active' 
      AND start_date <= NOW() 
      AND end_date >= NOW()
      ORDER BY created_at DESC
    `);
    res.json(elections);
  } catch (error) {
    console.error('Get active elections error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create election (Admin only)
router.post('/', authenticateToken, requireRole(['admin']), electionValidation, handleValidationErrors, async (req, res) => {
  try {
    const { title, description, start_date, end_date } = req.body;

    const [result] = await pool.execute(
      'INSERT INTO elections (title, description, start_date, end_date, created_by) VALUES (?, ?, ?, ?, ?)',
      [title, description, start_date, end_date, req.user.id]
    );

    res.status(201).json({
      message: 'Election created successfully',
      election: {
        id: result.insertId,
        title,
        description,
        start_date,
        end_date,
        status: 'upcoming'
      }
    });
  } catch (error) {
    console.error('Create election error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update election (Admin only)
router.put('/:id', authenticateToken, requireRole(['admin']), electionValidation, handleValidationErrors, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, start_date, end_date, status } = req.body;

    const [result] = await pool.execute(
      'UPDATE elections SET title = ?, description = ?, start_date = ?, end_date = ?, status = ? WHERE id = ?',
      [title, description, start_date, end_date, status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Election not found' });
    }

    res.json({ message: 'Election updated successfully' });
  } catch (error) {
    console.error('Update election error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete election (Admin only)
router.delete('/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.execute('DELETE FROM elections WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Election not found' });
    }

    res.json({ message: 'Election deleted successfully' });
  } catch (error) {
    console.error('Delete election error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single election by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const [elections] = await pool.execute(
      'SELECT * FROM elections WHERE id = ?',
      [id]
    );

    if (elections.length === 0) {
      return res.status(404).json({ error: 'Election not found' });
    }

    res.json(elections[0]);
  } catch (error) {
    console.error('Get election error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;