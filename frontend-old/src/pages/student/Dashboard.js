import React, { useState, useEffect } from 'react';
import { electionService } from '../../services/elections';
import { voteService } from '../../services/votes';
import { useAuth } from '../../context/AuthContext';
import './Student.css';

const StudentDashboard = () => {
  const [activeElections, setActiveElections] = useState([]);
  const [voteStatus, setVoteStatus] = useState({});
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [electionsResponse] = await Promise.all([
        electionService.getActiveElections()
      ]);

      const elections = electionsResponse.data;
      setActiveElections(elections);

      // Check vote status for each election
      const status = {};
      for (let election of elections) {
        try {
          const voteResponse = await voteService.checkVoteStatus(election.id);
          status[election.id] = voteResponse.data.hasVoted;
        } catch (error) {
          console.error(`Error checking vote status for election ${election.id}:`, error);
          status[election.id] = false;
        }
      }
      setVoteStatus(status);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVoteCast = (electionId) => {
    setVoteStatus(prev => ({
      ...prev,
      [electionId]: true
    }));
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="student-dashboard">
      <h1>Welcome, {user.full_name}!</h1>
      <p className="student-id">Student ID: {user.student_id}</p>

      <div className="active-elections-section">
        <h2>Active Elections</h2>
        
        {activeElections.length === 0 ? (
          <div className="no-elections">
            <p>No active elections at the moment.</p>
            <p>Check back later for upcoming elections.</p>
          </div>
        ) : (
          <div className="elections-grid">
            {activeElections.map(election => (
              <div key={election.id} className="election-card">
                <div className="election-header">
                  <h3>{election.title}</h3>
                  <span className={`vote-status ${voteStatus[election.id] ? 'voted' : 'not-voted'}`}>
                    {voteStatus[election.id] ? 'Voted' : 'Not Voted'}
                  </span>
                </div>
                
                <p className="election-description">{election.description}</p>
                
                <div className="election-dates">
                  <p><strong>Started:</strong> {new Date(election.start_date).toLocaleString()}</p>
                  <p><strong>Ends:</strong> {new Date(election.end_date).toLocaleString()}</p>
                </div>

                <div className="election-actions">
                  {voteStatus[election.id] ? (
                    <button className="btn-disabled" disabled>
                      Already Voted
                    </button>
                  ) : (
                    <button 
                      className="btn-primary"
                      onClick={() => window.location.href = `/student/elections/${election.id}`}
                    >
                      Vote Now
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;