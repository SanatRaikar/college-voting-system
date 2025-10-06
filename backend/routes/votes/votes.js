const express = require('express');
const { body } = require('express-validator');
const pool = require('../../config/database');
const { authenticateToken, requireRole } = require('../../middleware/auth');
const { handleValidationErrors } = require('../../middleware/validation');

const router = express.Router();

// Vote validation
const voteValidation = [
  body('election_id').isInt().withMessage('Valid election ID is required'),
  body('candidate_id').isInt().withMessage('Valid candidate ID is required')
];

// Cast vote (Student only)
router.post('/', authenticateToken, requireRole(['student']), voteValidation, handleValidationErrors, async (req, res) => {
  try {
    const { election_id, candidate_id } = req.body;
    const student_id = req.user.id;

    // Check if election exists and is active
    const [elections] = await pool.execute(
      'SELECT * FROM elections WHERE id = ? AND status = "active" AND start_date <= NOW() AND end_date >= NOW()',
      [election_id]
    );

    if (elections.length === 0) {
      return res.status(400).json({ error: 'Election is not active or does not exist' });
    }

    // Check if candidate exists in this election
    const [candidates] = await pool.execute(
      'SELECT * FROM candidates WHERE id = ? AND election_id = ?',
      [candidate_id, election_id]
    );

    if (candidates.length === 0) {
      return res.status(400).json({ error: 'Candidate not found in this election' });
    }

    // Check if student has already voted in this election
    const [existingVotes] = await pool.execute(
      'SELECT * FROM votes WHERE election_id = ? AND student_id = ?',
      [election_id, student_id]
    );

    if (existingVotes.length > 0) {
      return res.status(400).json({ error: 'You have already voted in this election' });
    }

    // Record the vote
    await pool.execute(
      'INSERT INTO votes (election_id, candidate_id, student_id) VALUES (?, ?, ?)',
      [election_id, candidate_id, student_id]
    );

    res.json({ message: 'Vote cast successfully' });
  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get election results (Admin only)
router.get('/results/:electionId', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { electionId } = req.params;

    // Get candidate-wise vote counts
    const [results] = await pool.execute(`
      SELECT c.id, c.name, c.description, c.photo_url, COUNT(v.id) as vote_count
      FROM candidates c 
      LEFT JOIN votes v ON c.id = v.candidate_id 
      WHERE c.election_id = ?
      GROUP BY c.id
      ORDER BY vote_count DESC
    `, [electionId]);

    // Get total votes
    const [totalVotes] = await pool.execute(
      'SELECT COUNT(*) as total FROM votes WHERE election_id = ?',
      [electionId]
    );

    res.json({
      election_id: parseInt(electionId),
      results,
      total_votes: totalVotes[0].total
    });
  } catch (error) {
    console.error('Get results error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Check if student has voted in an election
router.get('/has-voted/:electionId', authenticateToken, requireRole(['student']), async (req, res) => {
  try {
    const { electionId } = req.params;
    const student_id = req.user.id;

    const [votes] = await pool.execute(
      'SELECT * FROM votes WHERE election_id = ? AND student_id = ?',
      [electionId, student_id]
    );

    res.json({ hasVoted: votes.length > 0 });
  } catch (error) {
    console.error('Check vote error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;