const express = require('express');
const pool = require('../../config/database');
const { authenticateToken, requireRole } = require('../../middleware/auth');

const router = express.Router();

// Get results for all elections
router.get('/', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    // Get all elections
    const [elections] = await pool.execute('SELECT * FROM elections ORDER BY created_at DESC');
    
    const results = [];
    
    for (let election of elections) {
      // Get candidate-wise vote counts for each election
      const [electionResults] = await pool.execute(`
        SELECT c.id, c.name, c.description, c.photo_url, COUNT(v.id) as vote_count
        FROM candidates c 
        LEFT JOIN votes v ON c.id = v.candidate_id 
        WHERE c.election_id = ?
        GROUP BY c.id
        ORDER BY vote_count DESC
      `, [election.id]);

      // Get total votes
      const [totalVotes] = await pool.execute(
        'SELECT COUNT(*) as total FROM votes WHERE election_id = ?',
        [election.id]
      );

      results.push({
        election: election,
        results: electionResults,
        total_votes: totalVotes[0].total
      });
    }

    res.json(results);
  } catch (error) {
    console.error('Get all results error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;