import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Header from './components/common/Header';
import PrivateRoute from './components/common/PrivateRoute';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Home from './pages/common/Home';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminElections from './pages/admin/Elections';
import AdminCandidates from './pages/admin/Candidates';
import AdminResults from './pages/admin/Results';

// Student Pages
import StudentDashboard from './pages/student/Dashboard';
import StudentElections from './pages/student/Elections';
import StudentProfile from './pages/student/Profile';

import './App.css';

const AppContent = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="app-loading">Loading...</div>;
  }

  return (
    <div className="App">
      <Header />
      <main className="main-content">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={!user ? <Login /> : <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'} />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'} />} />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={
            <PrivateRoute requiredRole="admin">
              <AdminDashboard />
            </PrivateRoute>
          } />
          <Route path="/admin/elections" element={
            <PrivateRoute requiredRole="admin">
              <AdminElections />
            </PrivateRoute>
          } />
          <Route path="/admin/candidates" element={
            <PrivateRoute requiredRole="admin">
              <AdminCandidates />
            </PrivateRoute>
          } />
          <Route path="/admin/results" element={
            <PrivateRoute requiredRole="admin">
              <AdminResults />
            </PrivateRoute>
          } />

          {/* Student Routes */}
          <Route path="/student/dashboard" element={
            <PrivateRoute requiredRole="student">
              <StudentDashboard />
            </PrivateRoute>
          } />
          <Route path="/student/elections" element={
            <PrivateRoute requiredRole="student">
              <StudentElections />
            </PrivateRoute>
          } />
          <Route path="/student/elections/:electionId" element={
            <PrivateRoute requiredRole="student">
              <StudentElections />
            </PrivateRoute>
          } />
          <Route path="/student/profile" element={
            <PrivateRoute requiredRole="student">
              <StudentProfile />
            </PrivateRoute>
          } />

          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;