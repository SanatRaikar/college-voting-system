import React, { useState, useEffect } from 'react';
import { electionService } from '../../services/elections';
import { voteService } from '../../services/votes';
import './Admin.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalElections: 0,
    activeElections: 0,
    totalVotes: 0
  });
  const [recentElections, setRecentElections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [electionsResponse] = await Promise.all([
        electionService.getAllElections()
      ]);

      const elections = electionsResponse.data;
      const activeElections = elections.filter(e => e.status === 'active');
      
      // Calculate total votes across all elections
      let totalVotes = 0;
      for (let election of elections) {
        try {
          const resultsResponse = await voteService.getResults(election.id);
          totalVotes += resultsResponse.data.total_votes;
        } catch (error) {
          console.error(`Error fetching results for election ${election.id}:`, error);
        }
      }

      setStats({
        totalElections: elections.length,
        activeElections: activeElections.length,
        totalVotes
      });

      setRecentElections(elections.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Elections</h3>
          <p className="stat-number">{stats.totalElections}</p>
        </div>
        
        <div className="stat-card">
          <h3>Active Elections</h3>
          <p className="stat-number">{stats.activeElections}</p>
        </div>
        
        <div className="stat-card">
          <h3>Total Votes</h3>
          <p className="stat-number">{stats.totalVotes}</p>
        </div>
      </div>

      <div className="recent-elections">
        <h2>Recent Elections</h2>
        {recentElections.length === 0 ? (
          <p>No elections created yet.</p>
        ) : (
          <div className="elections-list">
            {recentElections.map(election => (
              <div key={election.id} className="election-item">
                <h4>{election.title}</h4>
                <p>Status: <span className={`status ${election.status}`}>{election.status}</span></p>
                <p>Period: {new Date(election.start_date).toLocaleDateString()} - {new Date(election.end_date).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;