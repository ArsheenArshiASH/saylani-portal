import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { auth } from './config/firebase.config';
import Layout from './components/Layout';
import SplashScreen from './components/SplashScreen';
import Home from './pages/Home';
import Lostfound from './pages/Lostfound';
import UserProfile from './pages/UserProfile';
import Login from './pages/Login';
import Register from './pages/Register';
import Complaints from './pages/Complaints';
import Volunteer from './pages/Volunteer';
import Dashboard from './pages/Dashboard';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const user = auth.currentUser;
  if (!user) {
    return <Navigate to="/login" />;
  }
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Splash Screen Route - No Layout */}
        <Route path="/" element={<SplashScreen />} />
        
        {/* Auth Routes - No Layout */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Dashboard as a top-level route with Layout */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<Dashboard />} />
        </Route>
        
        {/* Main App Routes - With Layout */}
        <Route path="/home" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="lostfound" element={
            <ProtectedRoute>
              <Lostfound />
            </ProtectedRoute>
          } />
          <Route path="complaints" element={
            <ProtectedRoute>
              <Complaints />
            </ProtectedRoute>
          } />
          <Route path="volunteer" element={
            <ProtectedRoute>
              <Volunteer/>
            </ProtectedRoute>
          } />
          <Route path="profile" element={
            <ProtectedRoute>
              <UserProfile />
            </ProtectedRoute>
          } />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;