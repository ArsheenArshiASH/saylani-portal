import React from 'react';
import { auth } from '../config/firebase.config';
import LostFoundCards from './LostFoundCards';

export default function UserProfile() {
  const user = auth.currentUser;

  return (
    <div>
      {/* Profile Header */}
      <div className="bg-light py-4 mb-4">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-auto">
              <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center" 
                   style={{ width: '80px', height: '80px', background: '#66b032' }}>
                <i className="bi bi-person-fill text-white" style={{ fontSize: '40px' }}></i>
              </div>
            </div>
            <div className="col">
              <h2>{user?.displayName || 'User'}</h2>
              <p className="text-muted mb-0">{user?.email}</p>
            </div>
          </div>
        </div>
      </div>

      {/* User's Posts */}
      <div className="container">
        <h3 className="mb-4">My Lost & Found Posts</h3>
        <LostFoundCards showUserPostsOnly={true} />
      </div>
    </div>
  );
}