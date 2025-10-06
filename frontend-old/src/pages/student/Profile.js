import React from 'react';
import { useAuth } from '../../context/AuthContext';
import './Student.css';

const StudentProfile = () => {
  const { user } = useAuth();

  return (
    <div className="student-profile">
      <h1>My Profile</h1>
      
      <div className="profile-card">
        <div className="profile-header">
          <h2>Personal Information</h2>
        </div>
        
        <div className="profile-info">
          <div className="info-item">
            <label>Student ID:</label>
            <span>{user.student_id}</span>
          </div>
          
          <div className="info-item">
            <label>Full Name:</label>
            <span>{user.full_name}</span>
          </div>
          
          <div className="info-item">
            <label>Email:</label>
            <span>{user.email}</span>
          </div>
          
          <div className="info-item">
            <label>Role:</label>
            <span className="role-badge">{user.role}</span>
          </div>
          
          <div className="info-item">
            <label>Account Status:</label>
            <span className="status-verified">Verified</span>
          </div>
        </div>
      </div>

      <div className="profile-actions">
        <h3>Account Actions</h3>
        <div className="action-buttons">
          <button className="btn-primary">
            Update Profile
          </button>
          <button className="btn-secondary">
            Change Password
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;