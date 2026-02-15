import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="text-center" style={{ 
      backgroundColor: '#f8f9fa',
      borderTop: '3px solid #66b032'
    }}>
      {/* Grid container */}
      <div className="container p-4">
        {/* Section: Social media */}
        <section className="mb-4 d-flex justify-content-center">
          {/* Facebook */}
          <a 
            className="btn btn-outline btn-floating m-1" 
            href="https://facebook.com" 
            target="_blank"
            rel="noopener noreferrer"
            role="button"
            style={{ 
              color: '#0057a8',
              borderColor: '#0057a8'
            }}
        
          >
            <i className="fab fa-facebook-f"></i>
          </a>

          {/* Twitter */}
          <a 
            className="btn btn-outline btn-floating m-1" 
            href="https://twitter.com" 
            target="_blank"
            rel="noopener noreferrer"
            role="button"
            style={{ 
              color: '#0057a8',
              borderColor: '#0057a8'
            }}
           
          >
            <i className="fab fa-twitter"></i>
          </a>

          {/* Google */}
          <a 
            className="btn btn-outline btn-floating m-1" 
            href="https://google.com" 
            target="_blank"
            rel="noopener noreferrer"
            role="button"
            style={{ 
              color: '#0057a8',
              borderColor: '#0057a8'
            }}

          >
            <i className="fab fa-google"></i>
          </a>

          {/* Instagram */}
          <a 
            className="btn btn-outline btn-floating m-1" 
            href="https://instagram.com" 
            target="_blank"
            rel="noopener noreferrer"
            role="button"
            style={{ 
              color: '#0057a8',
              borderColor: '#0057a8'
            }}
     
          >
            <i className="fab fa-instagram"></i>
          </a>

          {/* Linkedin */}
          <a 
            className="btn btn-outline btn-floating m-1" 
            href="https://linkedin.com" 
            target="_blank"
            rel="noopener noreferrer"
            role="button"
            style={{ 
              color: '#0057a8',
              borderColor: '#0057a8'
            }}
  
          >
            <i className="fab fa-linkedin-in"></i>
          </a>

          {/* Github */}
          <a 
            className="btn btn-outline btn-floating m-1" 
            href="https://github.com" 
            target="_blank"
            rel="noopener noreferrer"
            role="button"
            style={{ 
              color: '#0057a8',
              borderColor: '#0057a8'
            }}
  
          >
            <i className="fab fa-github"></i>
          </a>
        </section>
        {/* Section: Social media */}

        {/* Section: Form */}
        <section className="mb-4">
          <form action="" onSubmit={(e) => e.preventDefault()}>
            {/*Grid row*/}
            <div className="row d-flex justify-content-center">
              {/*Grid column*/}
              <div className="col-auto">
                <p className="pt-2">
                  <strong>Sign up for our newsletter</strong>
                </p>
              </div>

              {/*Grid column*/}
              <div className="col-md-5 col-12">
                {/* Email input */}
                <div className="form-outline mb-4">
                  <input 
                    type="email" 
                    id="form5Example24" 
                    className="form-control" 
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              {/*Grid column*/}
              <div className="col-auto">
                {/* Submit button */}
                <button 
                  type="submit" 
                  className="btn mb-4"
                  style={{
                    backgroundColor: '#66b032',
                    color: 'white',
                    border: 'none'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#4d8a26';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = '#66b032';
                  }}
                >
                  Subscribe
                </button>
              </div>
            </div>
          </form>
        </section>
        {/* Section: Form */}

        {/* Section: Text */}
        <section className="mb-4">
          <p style={{ color: '#666' }}>
            Saylani Mass IT Hub is dedicated to providing quality education and 
            fostering a supportive campus community. Join us in making a difference!
          </p>
        </section>
        {/* Section: Text */}

        {/* Section: Links */}
        <section>
          {/*Grid row*/}
          <div className="row">
            {/*Grid column*/}
            <div className="col-lg-3 col-md-6 mb-4 mb-md-0">
              <h5 className="text-uppercase" style={{ color: '#0057a8' }}>Quick Links</h5>
              <ul className="list-unstyled mb-0">
                <li>
                  <Link to="/" className="text-decoration-none" style={{ color: '#666' }}>
                    <i className="bi bi-chevron-right me-1" style={{ color: '#66b032', fontSize: '12px' }}></i>
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/lost-found" className="text-decoration-none" style={{ color: '#666' }}>
                    <i className="bi bi-chevron-right me-1" style={{ color: '#66b032', fontSize: '12px' }}></i>
                    Lost & Found
                  </Link>
                </li>
                <li>
                  <Link to="/complaints" className="text-decoration-none" style={{ color: '#666' }}>
                    <i className="bi bi-chevron-right me-1" style={{ color: '#66b032', fontSize: '12px' }}></i>
                    Complaints
                  </Link>
                </li>
              </ul>
            </div>

            {/*Grid column*/}
            <div className="col-lg-3 col-md-6 mb-4 mb-md-0">
              <h5 className="text-uppercase" style={{ color: '#0057a8' }}>Resources</h5>
              <ul className="list-unstyled mb-0">
                <li>
                  <Link to="/volunteer" className="text-decoration-none" style={{ color: '#666' }}>
                    <i className="bi bi-chevron-right me-1" style={{ color: '#66b032', fontSize: '12px' }}></i>
                    Volunteer
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="text-decoration-none" style={{ color: '#666' }}>
                    <i className="bi bi-chevron-right me-1" style={{ color: '#66b032', fontSize: '12px' }}></i>
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/profile" className="text-decoration-none" style={{ color: '#666' }}>
                    <i className="bi bi-chevron-right me-1" style={{ color: '#66b032', fontSize: '12px' }}></i>
                    My Profile
                  </Link>
                </li>
              </ul>
            </div>

            {/*Grid column*/}
            <div className="col-lg-3 col-md-6 mb-4 mb-md-0">
              <h5 className="text-uppercase" style={{ color: '#0057a8' }}>Support</h5>
              <ul className="list-unstyled mb-0">
                <li>
                  <a href="mailto:support@saylanihub.pk" className="text-decoration-none" style={{ color: '#666' }}>
                    <i className="bi bi-envelope me-1" style={{ color: '#66b032' }}></i>
                    Email Us
                  </a>
                </li>
                <li>
                  <a href="tel:+921234567890" className="text-decoration-none" style={{ color: '#666' }}>
                    <i className="bi bi-telephone me-1" style={{ color: '#66b032' }}></i>
                    Call Us
                  </a>
                </li>
                <li>
                  <a href="#" className="text-decoration-none" style={{ color: '#666' }}>
                    <i className="bi bi-chat me-1" style={{ color: '#66b032' }}></i>
                    Live Chat
                  </a>
                </li>
              </ul>
            </div>

            {/*Grid column*/}
            <div className="col-lg-3 col-md-6 mb-4 mb-md-0">
              <h5 className="text-uppercase" style={{ color: '#0057a8' }}>Address</h5>
              <ul className="list-unstyled mb-0">
                <li style={{ color: '#666' }}>
                  <i className="bi bi-geo-alt-fill me-1" style={{ color: '#66b032' }}></i>
                  Karachi, Pakistan
                </li>
                <li style={{ color: '#666' }}>
                  <i className="bi bi-building me-1" style={{ color: '#66b032' }}></i>
                  Main Campus
                </li>
                <li style={{ color: '#666' }}>
                  <i className="bi bi-clock me-1" style={{ color: '#66b032' }}></i>
                  Mon-Fri: 9AM-6PM
                </li>
              </ul>
            </div>
          </div>
        </section>
        {/* Section: Links */}
      </div>

      {/* Copyright */}
      <div 
        className="text-center p-3" 
        style={{ 
          backgroundColor: '#0057a8',
          color: 'white'
        }}
      >
        © {currentYear} Copyright:
        <a 
          className="text-reset fw-bold text-decoration-none ms-1" 
          href="/"
          style={{ color: '#66b032' }}
        >
          Saylani Mass IT Hub
        </a>
      </div>
    </footer>
  );
};

export default Footer;
