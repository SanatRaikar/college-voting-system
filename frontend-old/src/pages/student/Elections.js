import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { electionService } from '../../services/elections';
import { candidateService } from '../../services/candidates';
import { voteService } from '../../services/votes';
import './Student.css';

const StudentElectionVoting = () => {
  const { electionId } = useParams();
  const [election, setElection] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchElectionData();
  }, [electionId]);

  const fetchElectionData = async () => {
    try {
      const [electionResponse, candidatesResponse, voteStatusResponse] = await Promise.all([
        electionService.getActiveElections(),
        candidateService.getCandidatesByElection(electionId),
        voteService.checkVoteStatus(electionId)
      ]);

      const elections = electionResponse.data;
      const currentElection = elections.find(e => e.id === parseInt(electionId));
      
      if (!currentElection) {
        throw new Error('Election not found or not active');
      }

      setElection(currentElection);
      setCandidates(candidatesResponse.data);
      setHasVoted(voteStatusResponse.data.hasVoted);
    } catch (error) {
      console.error('Error fetching election data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async () => {
    if (!selectedCandidate) {
      alert('Please select a candidate to vote for');
      return;
    }

    setSubmitting(true);

    try {
      await voteService.castVote({
        election_id: parseInt(electionId),
        candidate_id: selectedCandidate
      });
      
      setHasVoted(true);
      alert('Vote cast successfully!');
    } catch (error) {
      alert(error.response?.data?.error || 'Error casting vote');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading election...</div>;
  }

  if (!election) {
    return <div className="error">Election not found or not active.</div>;
  }

  if (hasVoted) {
    return (
      <div className="voting-container">
        <div className="already-voted">
          <h2>You have already voted in this election</h2>
          <p>Thank you for participating in "{election.title}"</p>
          <button 
            className="btn-primary"
            onClick={() => window.history.back()}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="voting-container">
      <div className="election-info">
        <h1>{election.title}</h1>
        <p className="election-description">{election.description}</p>
        <p className="election-period">
          Voting Period: {new Date(election.start_date).toLocaleString()} - {new Date(election.end_date).toLocaleString()}
        </p>
      </div>

      <div className="candidates-section">
        <h2>Select Your Candidate</h2>
        
        {candidates.length === 0 ? (
          <p>No candidates available for this election.</p>
        ) : (
          <div className="candidates-grid">
            {candidates.map(candidate => (
              <div 
                key={candidate.id}
                className={`candidate-card ${selectedCandidate === candidate.id ? 'selected' : ''}`}
                onClick={() => setSelectedCandidate(candidate.id)}
              >
                <div className="candidate-photo">
                  {candidate.photo_url ? (
                    <img src={candidate.photo_url} alt={candidate.name} />
                  ) : (
                    <div className="photo-placeholder">
                      {candidate.name.split(' ').map(n => n[0]).join('')}
                    </div>
                  )}
                </div>
                
                <div className="candidate-info">
                  <h3>{candidate.name}</h3>
                  <p>{candidate.description}</p>
                </div>

                <div className="selection-indicator">
                  {selectedCandidate === candidate.id && '✓'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {candidates.length > 0 && (
        <div className="vote-actions">
          <button 
            className="btn-primary"
            onClick={handleVote}
            disabled={!selectedCandidate || submitting}
          >
            {submitting ? 'Casting Vote...' : 'Cast Vote'}
          </button>
          <p className="vote-warning">
            Note: You can only vote once per election. This action cannot be undone.
          </p>
        </div>
      )}
    </div>
  );
};

export default StudentElectionVoting;