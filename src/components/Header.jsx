import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth } from '../config/firebase.config';
import { signOut } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import navlogo from "../assets/navlogo.png"

export default function Header() {
  const [currentUser, setCurrentUser] = useState(null);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <header>
      {/* Top Bar */}
      <div style={{ background: '#66b032', color: 'white', padding: '8px 0', fontSize: '14px' }}>
        <div className="container">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <i className="bi bi-telephone-fill me-2"></i>
              +92 123 4567890
              <span className="mx-3">|</span>
              <i className="bi bi-envelope-fill me-2"></i>
              info@saylanihub.edu.pk
            </div>
            <div>
              <a href="#" className="text-white me-3"><i className="bi bi-facebook"></i></a>
              <a href="#" className="text-white me-3"><i className="bi bi-twitter"></i></a>
              <a href="#" className="text-white"><i className="bi bi-instagram"></i></a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="navbar navbar-expand-lg navbar-dark" style={{ background: '#0057a8' }}>
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center" to="/home">
            <img 
              src={navlogo} 
              alt="Saylani" 
              height="50"
              className="me-3 rounded-circle"
            />
            <div className='d-flex flex-column'>
              <h4 className="mb-0 fs-6">Saylani Mass IT Hub</h4>
              <small style={{ fontSize: '12px', opacity: '0.9' }}>Campus Portal</small>
            </div>
          </Link>
          
          <button 
            className="navbar-toggler" 
            type="button" 
            onClick={() => setShowMobileMenu(!showMobileMenu)}
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          
          <div className={`collapse navbar-collapse ${showMobileMenu ? 'show' : ''}`}>
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <Link className="nav-link" to="/home" onClick={() => setShowMobileMenu(false)}>
                  <i className="bi bi-house-door-fill me-1"></i> Home
                </Link>
              </li>

              {currentUser ? (
                <>
                  <li className="nav-item">
                    <Link className="nav-link" to="/home/lostfound" onClick={() => setShowMobileMenu(false)}>
                      <i className="bi bi-search me-1"></i> Lost & Found
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link" to="/home/complaints" onClick={() => setShowMobileMenu(false)}>
                      <i className="bi bi-exclamation-triangle-fill me-1"></i> Complaints
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link" to="/home/volunteer" onClick={() => setShowMobileMenu(false)}>
                      <i className="bi bi-person-raised-hand me-1"></i> Volunteer
                    </Link>
                  </li>
                  <li className="nav-item">
                    {/* Fixed: Now pointing to top-level dashboard route */}
                    <Link className="nav-link" to="/dashboard" onClick={() => setShowMobileMenu(false)}>
                      <i className="bi bi-grid-fill me-1"></i> Dashboard
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link" to="/home/profile" onClick={() => setShowMobileMenu(false)}>
                      <i className="bi bi-person-circle me-1"></i> Profile
                    </Link>
                  </li>
                  <li className="nav-item">
                    <button className="btn btn-outline-light btn-sm ms-2" onClick={handleLogout}>
                      <i className="bi bi-box-arrow-right"></i> Logout
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li className="nav-item">
                    <Link className="nav-link" to="/login">
                      <i className="bi bi-box-arrow-in-right me-1"></i> Login
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link" to="/register">
                      <i className="bi bi-person-plus-fill me-1"></i> Sign Up
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}