import React from 'react';
import LostFoundCards from './LostFoundCards';

export default function Home() {
  return (
    <div>
      {/* Hero Section with Saylani Theme */}
      <div style={{ 
        background: 'linear-gradient(135deg, #66b032 0%, #0057a8 100%)',
        color: 'white',
        padding: '60px 0'
      }}>
        <div className="container text-center">
          <h1 className="display-4">Saylani Mass IT Hub</h1>
          <p className="lead">Lost & Found Portal - Help us reunite items with their owners</p>
        </div>
      </div>

      {/* Lost & Found Posts */}
      <LostFoundCards />
    </div>
  );
}
