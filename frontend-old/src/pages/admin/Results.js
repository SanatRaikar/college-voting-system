import React, { useState, useEffect } from 'react';
import { voteService } from '../../services/votes';
import { electionService } from '../../services/elections';
import ResultsChart from '../../components/admin/ResultsChart';
import './Admin.css';

const AdminResults = () => {
  const [results, setResults] = useState([]);
  const [selectedElection, setSelectedElection] = useState(null);
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchElections();
  }, []);

  const fetchElections = async () => {
    try {
      const response = await electionService.getAllElections();
      setElections(response.data);
      if (response.data.length > 0) {
        setSelectedElection(response.data[0].id);
        fetchResults(response.data[0].id);
      }
    } catch (error) {
      console.error('Error fetching elections:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchResults = async (electionId) => {
    try {
      const response = await voteService.getResults(electionId);
      setResults(response.data);
    } catch (error) {
      console.error('Error fetching results:', error);
    }
  };

  const handleElectionChange = (electionId) => {
    setSelectedElection(electionId);
    fetchResults(electionId);
  };

  const getElection = () => {
    return elections.find(e => e.id === selectedElection);
  };

  if (loading) {
    return <div className="loading">Loading results...</div>;
  }

  return (
    <div className="admin-results">
      <h1>Election Results</h1>

      {elections.length === 0 ? (
        <p>No elections available.</p>
      ) : (
        <>
          <div className="election-selector">
            <label htmlFor="election-select">Select Election:</label>
            <select
              id="election-select"
              value={selectedElection || ''}
              onChange={(e) => handleElectionChange(parseInt(e.target.value))}
            >
              {elections.map(election => (
                <option key={election.id} value={election.id}>
                  {election.title}
                </option>
              ))}
            </select>
          </div>

          {selectedElection && (
            <div className="results-container">
              <div className="results-header">
                <h2>{getElection()?.title}</h2>
                <p className="total-votes">Total Votes: {results.total_votes || 0}</p>
              </div>

              {results.results && results.results.length > 0 ? (
                <>
                  <ResultsChart results={results.results} />
                  
                  <div className="results-table">
                    <h3>Detailed Results</h3>
                    <table>
                      <thead>
                        <tr>
                          <th>Candidate</th>
                          <th>Votes</th>
                          <th>Percentage</th>
                        </tr>
                      </thead>
                      <tbody>
                        {results.results.map((candidate, index) => (
                          <tr key={candidate.id}>
                            <td>
                              <div className="candidate-info">
                                {candidate.photo_url && (
                                  <img src={candidate.photo_url} alt={candidate.name} className="candidate-photo" />
                                )}
                                <span>{candidate.name}</span>
                              </div>
                            </td>
                            <td>{candidate.vote_count}</td>
                            <td>
                              {results.total_votes > 0 
                                ? ((candidate.vote_count / results.total_votes) * 100).toFixed(1) + '%'
                                : '0%'
                              }
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <p>No votes cast for this election yet.</p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminResults;