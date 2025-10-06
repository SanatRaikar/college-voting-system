import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Home.css';

const Home = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="home">
      <div className="hero-section">
        <div className="hero-content">
          <h1>College Voting System</h1>
          <p>A secure and transparent platform for conducting college elections</p>
          
          {!isAuthenticated ? (
            <div className="hero-actions">
              <Link to="/login" className="btn-primary">Login</Link>
              <Link to="/register" className="btn-secondary">Register as Student</Link>
            </div>
          ) : (
            <div className="hero-actions">
              <Link 
                to={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'} 
                className="btn-primary"
              >
                Go to Dashboard
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="features-section">
        <div className="container">
          <h2>Features</h2>
          <div className="features-grid">
            <div className="feature-card">
              <h3>Secure Voting</h3>
              <p>One vote per student with JWT authentication and password hashing</p>
            </div>
            
            <div className="feature-card">
              <h3>Real-time Results</h3>
              <p>Live election results and analytics for administrators</p>
            </div>
            
            <div className="feature-card">
              <h3>Time-bound Elections</h3>
              <p>Voting only during specified time periods</p>
            </div>
            
            <div className="feature-card">
              <h3>Role-based Access</h3>
              <p>Separate interfaces for administrators and students</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;