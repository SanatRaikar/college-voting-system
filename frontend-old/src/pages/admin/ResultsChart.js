import React from 'react';
import './AdminComponents.css';

const ResultsChart = ({ results }) => {
  const totalVotes = results.reduce((sum, candidate) => sum + candidate.vote_count, 0);

  return (
    <div className="results-chart">
      <h3>Vote Distribution</h3>
      <div className="chart-container">
        {results.map((candidate, index) => {
          const percentage = totalVotes > 0 ? (candidate.vote_count / totalVotes) * 100 : 0;
          
          return (
            <div key={candidate.id} className="chart-bar">
              <div className="bar-label">
                <span className="candidate-name">{candidate.name}</span>
                <span className="vote-count">{candidate.vote_count} votes</span>
              </div>
              <div className="bar-container">
                <div 
                  className="bar-fill"
                  style={{ width: `${percentage}%` }}
                >
                  <span className="percentage">{percentage.toFixed(1)}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ResultsChart;