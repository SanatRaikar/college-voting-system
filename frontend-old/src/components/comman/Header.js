import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Header.css';

const Header = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">
          College Voting System
        </Link>
        
        <nav className="nav">
          {user ? (
            <>
              {isAdmin ? (
                <>
                  <Link to="/admin/dashboard" className="nav-link">Dashboard</Link>
                  <Link to="/admin/elections" className="nav-link">Elections</Link>
                  <Link to="/admin/candidates" className="nav-link">Candidates</Link>
                  <Link to="/admin/results" className="nav-link">Results</Link>
                </>
              ) : (
                <>
                  <Link to="/student/dashboard" className="nav-link">Dashboard</Link>
                  <Link to="/student/elections" className="nav-link">Elections</Link>
                  <Link to="/student/profile" className="nav-link">Profile</Link>
                </>
              )}
              <div className="user-menu">
                <span className="user-name">Welcome, {user.full_name}</span>
                <button onClick={handleLogout} className="logout-btn">
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="auth-links">
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="nav-link">Register</Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;