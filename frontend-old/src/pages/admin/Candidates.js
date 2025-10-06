import React, { useState, useEffect } from 'react';
import { candidateService } from '../../services/candidates';
import { electionService } from '../../services/elections';
import CandidateForm from '../../components/admin/CandidateForm';
import './Admin.css';

const AdminCandidates = () => {
  const [candidates, setCandidates] = useState([]);
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [candidatesResponse, electionsResponse] = await Promise.all([
        candidateService.getCandidatesByElection('all'),
        electionService.getAllElections()
      ]);
      setCandidates(candidatesResponse.data);
      setElections(electionsResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCandidate = async (candidateData) => {
    try {
      await candidateService.createCandidate(candidateData);
      setShowForm(false);
      fetchData();
    } catch (error) {
      console.error('Error creating candidate:', error);
      throw error;
    }
  };

  const handleUpdateCandidate = async (id, candidateData) => {
    try {
      await candidateService.updateCandidate(id, candidateData);
      setEditingCandidate(null);
      fetchData();
    } catch (error) {
      console.error('Error updating candidate:', error);
      throw error;
    }
  };

  const handleDeleteCandidate = async (id) => {
    if (window.confirm('Are you sure you want to delete this candidate?')) {
      try {
        await candidateService.deleteCandidate(id);
        fetchData();
      } catch (error) {
        console.error('Error deleting candidate:', error);
        alert('Error deleting candidate');
      }
    }
  };

  const getElectionName = (electionId) => {
    const election = elections.find(e => e.id === electionId);
    return election ? election.title : 'Unknown Election';
  };

  if (loading) {
    return <div className="loading">Loading candidates...</div>;
  }

  return (
    <div className="admin-candidates">
      <div className="page-header">
        <h1>Manage Candidates</h1>
        <button 
          className="btn-primary"
          onClick={() => setShowForm(true)}
        >
          Add New Candidate
        </button>
      </div>

      {showForm && (
        <CandidateForm
          elections={elections}
          onSubmit={handleCreateCandidate}
          onCancel={() => setShowForm(false)}
        />
      )}

      {editingCandidate && (
        <CandidateForm
          candidate={editingCandidate}
          elections={elections}
          onSubmit={(data) => handleUpdateCandidate(editingCandidate.id, data)}
          onCancel={() => setEditingCandidate(null)}
        />
      )}

      <div className="candidates-list">
        {candidates.length === 0 ? (
          <p>No candidates added yet.</p>
        ) : (
          <div className="table-container">
            <table className="candidates-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Election</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {candidates.map(candidate => (
                  <tr key={candidate.id}>
                    <td>
                      <div className="candidate-info">
                        {candidate.photo_url && (
                          <img src={candidate.photo_url} alt={candidate.name} className="candidate-photo" />
                        )}
                        <span>{candidate.name}</span>
                      </div>
                    </td>
                    <td>{candidate.election_title || getElectionName(candidate.election_id)}</td>
                    <td>{candidate.description}</td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn-secondary"
                          onClick={() => setEditingCandidate(candidate)}
                        >
                          Edit
                        </button>
                        <button 
                          className="btn-danger"
                          onClick={() => handleDeleteCandidate(candidate.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminCandidates;