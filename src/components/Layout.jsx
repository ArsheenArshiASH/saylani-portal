// components/Layout.js
import React from 'react';
import Header from './Header';
import Footer from './Footer';
import { Outlet, useLocation } from 'react-router-dom';

const Layout = () => {
  const location = useLocation();
  
  // List of paths where header/footer should NOT be shown
  const authPaths = [
    '/login',
    '/signup', 
    '/register',
    '/forgot-password',
    '/reset-password',
    '/verify-email'
  ];

  // Check if current path is an auth page
  const isAuthPage = authPaths.includes(location.pathname);

  // If it's an auth page, don't show header/footer
  if (isAuthPage) {
    return <Outlet />;
  }

  // For all other pages, show header and footer
  return (
    <>
      <Header />
      <main className="main-content">
        <Outlet />
      </main>
      <Footer />
    </>
  );
};

export default Layout;