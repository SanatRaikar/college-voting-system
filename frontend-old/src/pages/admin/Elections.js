import React, { useState, useEffect } from 'react';
import { electionService } from '../../services/elections';
import ElectionForm from '../../components/admin/ElectionForm';
import './Admin.css';

const AdminElections = () => {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingElection, setEditingElection] = useState(null);

  useEffect(() => {
    fetchElections();
  }, []);

  const fetchElections = async () => {
    try {
      const response = await electionService.getAllElections();
      setElections(response.data);
    } catch (error) {
      console.error('Error fetching elections:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateElection = async (electionData) => {
    try {
      await electionService.createElection(electionData);
      setShowForm(false);
      fetchElections();
    } catch (error) {
      console.error('Error creating election:', error);
      throw error;
    }
  };

  const handleUpdateElection = async (id, electionData) => {
    try {
      await electionService.updateElection(id, electionData);
      setEditingElection(null);
      fetchElections();
    } catch (error) {
      console.error('Error updating election:', error);
      throw error;
    }
  };

  const handleDeleteElection = async (id) => {
    if (window.confirm('Are you sure you want to delete this election?')) {
      try {
        await electionService.deleteElection(id);
        fetchElections();
      } catch (error) {
        console.error('Error deleting election:', error);
        alert('Error deleting election');
      }
    }
  };

  const getStatusBadge = (election) => {
    const now = new Date();
    const start = new Date(election.start_date);
    const end = new Date(election.end_date);

    if (now < start) return 'upcoming';
    if (now > end) return 'completed';
    return 'active';
  };

  if (loading) {
    return <div className="loading">Loading elections...</div>;
  }

  return (
    <div className="admin-elections">
      <div className="page-header">
        <h1>Manage Elections</h1>
        <button 
          className="btn-primary"
          onClick={() => setShowForm(true)}
        >
          Create New Election
        </button>
      </div>

      {showForm && (
        <ElectionForm
          onSubmit={handleCreateElection}
          onCancel={() => setShowForm(false)}
        />
      )}

      {editingElection && (
        <ElectionForm
          election={editingElection}
          onSubmit={(data) => handleUpdateElection(editingElection.id, data)}
          onCancel={() => setEditingElection(null)}
        />
      )}

      <div className="elections-grid">
        {elections.length === 0 ? (
          <p>No elections created yet.</p>
        ) : (
          elections.map(election => (
            <div key={election.id} className="election-card">
              <div className="election-header">
                <h3>{election.title}</h3>
                <span className={`status ${getStatusBadge(election)}`}>
                  {getStatusBadge(election)}
                </span>
              </div>
              
              <p className="election-description">{election.description}</p>
              
              <div className="election-dates">
                <p><strong>Start:</strong> {new Date(election.start_date).toLocaleString()}</p>
                <p><strong>End:</strong> {new Date(election.end_date).toLocaleString()}</p>
              </div>

              <div className="election-actions">
                <button 
                  className="btn-secondary"
                  onClick={() => setEditingElection(election)}
                >
                  Edit
                </button>
                <button 
                  className="btn-danger"
                  onClick={() => handleDeleteElection(election.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminElections;