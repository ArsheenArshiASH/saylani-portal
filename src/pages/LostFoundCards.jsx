import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../config/firebase.config';

export default function LostFoundCards({ showUserPostsOnly = false }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const q = query(collection(db, 'lost_found_posts'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Filter by user if showUserPostsOnly is true
      const currentUser = auth.currentUser;
      const filteredPosts = showUserPostsOnly && currentUser
        ? postsData.filter(post => post.userId === currentUser?.uid)
        : postsData;
      
      setPosts(filteredPosts);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching posts:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [showUserPostsOnly]);

  const handleStatusUpdate = async (postId, newStatus) => {
    try {
      const postRef = doc(db, 'lost_found_posts', postId);
      await updateDoc(postRef, {
        status: newStatus,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const filteredPosts = posts.filter(post => {
    if (filter !== 'all' && post.category !== filter) return false;
    if (statusFilter !== 'all' && post.status !== statusFilter) return false;
    return true;
  });

  const getStatusBadgeClass = (status) => {
    switch(status) {
      case 'pending': return 'bg-warning text-dark';
      case 'resolved': return 'bg-success';
      case 'closed': return 'bg-secondary';
      default: return 'bg-primary';
    }
  };

  const getCategoryBadgeClass = (category) => {
    return category === 'lost' ? 'bg-danger' : 'bg-success';
  };

  if (loading) {
    return (
      <div className="text-center my-5">
        <div className="spinner-border" style={{ color: '#66b032' }} role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container my-4">
      {/* Filters */}
      <div className="row mb-4">
        <div className="col-md-6">
          <div className="btn-group w-100">
            <button
              className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setFilter('all')}
            >
              All Posts
            </button>
            <button
              className={`btn ${filter === 'lost' ? 'btn-danger' : 'btn-outline-danger'}`}
              onClick={() => setFilter('lost')}
            >
              Lost Items
            </button>
            <button
              className={`btn ${filter === 'found' ? 'btn-success' : 'btn-outline-success'}`}
              onClick={() => setFilter('found')}
            >
              Found Items
            </button>
          </div>
        </div>
        <div className="col-md-6">
          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Posts Grid */}
      <div className="row">
        {filteredPosts.length === 0 ? (
          <div className="col-12 text-center py-5">
            <i className="bi bi-inbox display-1 text-muted"></i>
            <h4 className="text-muted mt-3">No posts found</h4>
          </div>
        ) : (
          filteredPosts.map(post => (
            <div key={post.id} className="col-md-6 col-lg-4 mb-4">
              <div className="card h-100 shadow-sm">
                <div className="position-relative">
                  <img 
                    src={post.imageUrl || 'https://via.placeholder.com/300x200?text=No+Image'} 
                    className="card-img-top" 
                    alt={post.title}
                    style={{ height: '200px', objectFit: 'cover' }}
                  />
                  <span className={`position-absolute top-0 end-0 m-2 badge ${getCategoryBadgeClass(post.category)}`}>
                    {post.category.toUpperCase()}
                  </span>
                </div>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="card-title mb-0">{post.title}</h5>
                    <span className={`badge ${getStatusBadgeClass(post.status)}`}>
                      {post.status}
                    </span>
                  </div>
                  <p className="card-text text-muted small mb-2">
                    <i className="bi bi-geo-alt me-1"></i> {post.location}
                  </p>
                  <p className="card-text text-muted small mb-2">
                    <i className="bi bi-calendar me-1"></i> {new Date(post.date).toLocaleDateString()}
                  </p>
                  <p className="card-text">{post.description.substring(0, 100)}...</p>
                  <p className="card-text">
                    <small className="text-muted">
                      <i className="bi bi-person me-1"></i> {post.userName}
                    </small>
                  </p>
                </div>
                
                {/* Status Update (only for user's own posts) */}
                {showUserPostsOnly && auth.currentUser && post.userId === auth.currentUser.uid && (
                  <div className="card-footer bg-transparent">
                    <select
                      className="form-select form-select-sm"
                      value={post.status}
                      onChange={(e) => handleStatusUpdate(post.id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}