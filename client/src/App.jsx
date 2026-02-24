import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import WorkerDashboard from './pages/WorkerDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import JobDetails from './pages/JobDetails';
import Profile from './pages/Profile';
import './index.css';

import MyApplications from './pages/MyApplications';

const PrivateRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
};

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/worker-dashboard/*"
          element={
            <PrivateRoute role="worker">
              <WorkerDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/customer-dashboard/*"
          element={
            <PrivateRoute role="customer">
              <CustomerDashboard />
            </PrivateRoute>
          }
        />
        <Route path="/my-applications" element={<PrivateRoute><MyApplications /></PrivateRoute>} />
        <Route path="/accepted-jobs" element={<PrivateRoute><MyApplications /></PrivateRoute>} />
        <Route path="/job/:id" element={<JobDetails />} />
        <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" />
        <AnimatedRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
