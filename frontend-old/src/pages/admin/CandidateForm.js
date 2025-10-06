import React, { useState, useEffect } from 'react';
import './AdminComponents.css';

const CandidateForm = ({ candidate, elections, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    election_id: '',
    name: '',
    description: '',
    photo_url: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (candidate) {
      setFormData({
        election_id: candidate.election_id,
        name: candidate.name,
        description: candidate.description,
        photo_url: candidate.photo_url || ''
      });
    } else if (elections.length > 0) {
      setFormData(prev => ({
        ...prev,
        election_id: elections[0].id
      }));
    }
  }, [candidate, elections]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-modal">
      <div className="form-content">
        <h2>{candidate ? 'Edit Candidate' : 'Add New Candidate'}</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Election</label>
            <select
              name="election_id"
              value={formData.election_id}
              onChange={handleChange}
              required
            >
              <option value="">Select Election</option>
              {elections.map(election => (
                <option key={election.id} value={election.id}>
                  {election.title}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Candidate Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows="3"
            />
          </div>

          <div className="form-group">
            <label>Photo URL (Optional)</label>
            <input
              type="url"
              name="photo_url"
              value={formData.photo_url}
              onChange={handleChange}
              placeholder="https://example.com/photo.jpg"
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={onCancel}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
            >
              {loading ? 'Saving...' : (candidate ? 'Update' : 'Create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CandidateForm;