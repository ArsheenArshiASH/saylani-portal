import React, { useState, useEffect } from 'react';
import { collection, addDoc, query, onSnapshot, doc, updateDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db, auth } from '../config/firebase.config';
import { onAuthStateChanged } from 'firebase/auth';

export default function Complaints() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [complaints, setComplaints] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [complaintData, setComplaintData] = useState({
    category: '',
    title: '',
    description: '',
    location: '',
    priority: 'medium',
    status: 'pending'
  });
  const [message, setMessage] = useState('');

  // Complaint categories
  const complaintCategories = [
    { value: 'internet', label: '🌐 Internet Issue', icon: 'bi-wifi' },
    { value: 'electricity', label: '⚡ Electricity Problem', icon: 'bi-lightning' },
    { value: 'water', label: '💧 Water Supply', icon: 'bi-droplet' },
    { value: 'maintenance', label: '🔧 Maintenance', icon: 'bi-tools' },
    { value: 'cleanliness', label: '🧹 Cleanliness', icon: 'bi-brush' },
    { value: 'security', label: '🛡️ Security', icon: 'bi-shield' },
    { value: 'noise', label: '🔊 Noise Complaint', icon: 'bi-megaphone' },
    { value: 'harassment', label: '⚠️ Harassment', icon: 'bi-exclamation-triangle' },
    { value: 'transport', label: '🚌 Transport', icon: 'bi-bus' },
    { value: 'canteen', label: '🍽️ Canteen/Food', icon: 'bi-cup-hot' },
    { value: 'library', label: '📚 Library', icon: 'bi-book' },
    { value: 'other', label: '📌 Other', icon: 'bi-three-dots' }
  ];

  // Priority levels
  const priorities = [
    { value: 'low', label: '🟢 Low', color: '#28a745' },
    { value: 'medium', label: '🟡 Medium', color: '#ffc107' },
    { value: 'high', label: '🟠 High', color: '#fd7e14' },
    { value: 'urgent', label: '🔴 Urgent', color: '#dc3545' }
  ];

  // Status options
  const statusOptions = [
    { value: 'pending', label: '⏳ Pending', color: '#ffc107' },
    { value: 'in-progress', label: '🔄 In Progress', color: '#17a2b8' },
    { value: 'resolved', label: '✅ Resolved', color: '#28a745' },
    { value: 'rejected', label: '❌ Rejected', color: '#dc3545' }
  ];

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    // Real-time complaints with ordering
    const q = query(
      collection(db, 'complaints'), 
      orderBy('createdAt', 'desc')
    );
    
    const unsubscribeComplaints = onSnapshot(q, (snapshot) => {
      const complaintsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate()
      }));
      setComplaints(complaintsData);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeComplaints();
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentUser) {
      setMessage('You must be logged in');
      return;
    }

    if (!complaintData.category || !complaintData.title || !complaintData.description) {
      setMessage('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, 'complaints'), {
        ...complaintData,
        userId: currentUser.uid,
        userEmail: currentUser.email,
        userName: currentUser.displayName || currentUser.email.split('@')[0],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        comments: []
      });

      setMessage('Complaint submitted successfully!');
      setComplaintData({
        category: '',
        title: '',
        description: '',
        location: '',
        priority: 'medium',
        status: 'pending'
      });
      setShowForm(false);
      
      // Clear message after 3 seconds
      setTimeout(() => setMessage(''), 3000);
      
    } catch (error) {
      setMessage('Error submitting complaint: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (complaintId, newStatus) => {
    try {
      await updateDoc(doc(db, 'complaints', complaintId), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const getPriorityBadge = (priority) => {
    const p = priorities.find(p => p.value === priority);
    return p ? { color: p.color, label: p.label } : { color: '#6c757d', label: '⚪ Unknown' };
  };

  const getStatusBadge = (status) => {
    const s = statusOptions.find(s => s.value === status);
    return s ? { color: s.color, label: s.label } : { color: '#6c757d', label: '⚪ Unknown' };
  };

  const getCategoryIcon = (category) => {
    const cat = complaintCategories.find(c => c.value === category);
    return cat ? cat.icon : 'bi-tag';
  };

  if (loading && !complaints.length) {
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
      {/* Header */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <h2 style={{ color: '#0057a8' }}>
              <i className="bi bi-exclamation-triangle-fill me-2 fs-4"></i>
              Complaints Portal
            </h2>
            <button 
              className="btn btn-md w-50"
              style={{ 
                background: 'linear-gradient(135deg, #66b032 0%, #0057a8 100%)',
                color: 'white',
                border: 'none'
              }}
              onClick={() => setShowForm(!showForm)}
            >
              <i className={`bi ${showForm ? 'bi-dash-circle' : 'bi-plus-circle'} me-2`}></i>
              {showForm ? 'Close Form' : 'New Complaint'}
            </button>
          </div>
        </div>
      </div>

      {/* Complaint Form */}
      {showForm && (
        <div className="row mb-4">
          <div className="col-md-10 mx-auto">
            <div className="card shadow">
              <div className="card-header" style={{ background: '#0057a8', color: 'white' }}>
                <h4 className="mb-0">
                  <i className="bi bi-pencil-square me-2"></i>
                  Submit New Complaint
                </h4>
              </div>
              <div className="card-body">
                {message && (
                  <div className={`alert ${message.includes('success') ? 'alert-success' : 'alert-danger'}`}>
                    {message}
                  </div>
                )}
                
                <form onSubmit={handleSubmit}>
                  <div className="row">
                    {/* Category Dropdown */}
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-bold">
                        <i className="bi bi-tags me-2" style={{ color: '#66b032' }}></i>
                        Complaint Category <span className="text-danger">*</span>
                      </label>
                      <select
                        className="form-select form-select-lg"
                        value={complaintData.category}
                        onChange={(e) => setComplaintData({...complaintData, category: e.target.value})}
                        required
                      >
                        <option value="">Select a category...</option>
                        {complaintCategories.map(cat => (
                          <option key={cat.value} value={cat.value}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Priority Dropdown */}
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-bold">
                        <i className="bi bi-exclamation-octagon me-2" style={{ color: '#66b032' }}></i>
                        Priority Level
                      </label>
                      <select
                        className="form-select form-select-lg"
                        value={complaintData.priority}
                        onChange={(e) => setComplaintData({...complaintData, priority: e.target.value})}
                      >
                        {priorities.map(p => (
                          <option key={p.value} value={p.value}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Title */}
                  <div className="mb-3">
                    <label className="form-label fw-bold">
                      <i className="bi bi-heading me-2" style={{ color: '#66b032' }}></i>
                      Complaint Title <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-lg"
                      placeholder="Brief summary of the issue"
                      value={complaintData.title}
                      onChange={(e) => setComplaintData({...complaintData, title: e.target.value})}
                      required
                    />
                  </div>

                  {/* Location */}
                  <div className="mb-3">
                    <label className="form-label fw-bold">
                      <i className="bi bi-geo-alt me-2" style={{ color: '#66b032' }}></i>
                      Location
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Where did this occur? (e.g., Building A, Room 201)"
                      value={complaintData.location}
                      onChange={(e) => setComplaintData({...complaintData, location: e.target.value})}
                    />
                  </div>

                  {/* Description */}
                  <div className="mb-3">
                    <label className="form-label fw-bold">
                      <i className="bi bi-chat-dots me-2" style={{ color: '#66b032' }}></i>
                      Detailed Description <span className="text-danger">*</span>
                    </label>
                    <textarea
                      className="form-control"
                      rows="5"
                      placeholder="Please provide as much detail as possible..."
                      value={complaintData.description}
                      onChange={(e) => setComplaintData({...complaintData, description: e.target.value})}
                      required
                    ></textarea>
                  </div>

                  {/* Submit Button */}
                  <div className="d-grid gap-2">
                    <button 
                      type="submit" 
                      className="btn btn-lg"
                      style={{
                        background: 'linear-gradient(135deg, #66b032 0%, #0057a8 100%)',
                        color: 'white',
                        border: 'none'
                      }}
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Submitting...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-send me-2"></i>
                          Submit Complaint
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Complaints List */}
      <div className="row">
        <div className="col-12">
          <h3 className="mb-4" style={{ color: '#0057a8' }}>
            <i className="bi bi-list-ul me-2"></i>
            All Complaints
          </h3>
        </div>

        {/* Stats Summary */}
        <div className="col-12 mb-4">
          <div className="row">
            <div className="col-md-3 mb-2">
              <div className="card bg-warning text-dark">
                <div className="card-body text-center">
                  <h5>⏳ Pending</h5>
                  <h3>{complaints.filter(c => c.status === 'pending').length}</h3>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-2">
              <div className="card bg-info text-white">
                <div className="card-body text-center">
                  <h5>🔄 In Progress</h5>
                  <h3>{complaints.filter(c => c.status === 'in-progress').length}</h3>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-2">
              <div className="card bg-success text-white">
                <div className="card-body text-center">
                  <h5>✅ Resolved</h5>
                  <h3>{complaints.filter(c => c.status === 'resolved').length}</h3>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-2">
              <div className="card bg-danger text-white">
                <div className="card-body text-center">
                  <h5>❌ Rejected</h5>
                  <h3>{complaints.filter(c => c.status === 'rejected').length}</h3>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Complaints Grid */}
        {complaints.map(complaint => (
          <div key={complaint.id} className="col-md-6 mb-4">
            <div className="card h-100 shadow-sm">
              <div className="card-header d-flex justify-content-between align-items-center" 
                   style={{ background: '#f8f9fa' }}>
                <div>
                  <i className={`${getCategoryIcon(complaint.category)} me-2`} style={{ color: '#66b032' }}></i>
                  <span className="fw-bold">{complaint.category}</span>
                </div>
                <span className="badge" style={{ 
                  backgroundColor: getPriorityBadge(complaint.priority).color,
                  color: 'white',
                  padding: '8px 12px'
                }}>
                  {getPriorityBadge(complaint.priority).label}
                </span>
              </div>
              
              <div className="card-body">
                <h5 className="card-title">{complaint.title}</h5>
                
                {complaint.location && (
                  <p className="card-text text-muted small">
                    <i className="bi bi-geo-alt me-1"></i> {complaint.location}
                  </p>
                )}
                
                <p className="card-text">{complaint.description}</p>
                
                <div className="d-flex justify-content-between align-items-center mt-3">
                  <span className="badge" style={{ 
                    backgroundColor: getStatusBadge(complaint.status).color,
                    color: 'white',
                    padding: '8px 12px'
                  }}>
                    {getStatusBadge(complaint.status).label}
                  </span>
                  
                  <small className="text-muted">
                    <i className="bi bi-person me-1"></i>
                    {complaint.userName}
                  </small>
                </div>
                
                <div className="mt-2">
                  <small className="text-muted">
                    <i className="bi bi-clock me-1"></i>
                    {complaint.createdAt?.toLocaleDateString()} at {complaint.createdAt?.toLocaleTimeString()}
                  </small>
                </div>
              </div>
              
              {/* Status Update (only for user's own complaints or admin) */}
              {(complaint.userId === currentUser?.uid || currentUser?.email === 'admin@saylani.com') && (
                <div className="card-footer bg-transparent">
                  <label className="form-label small fw-bold">Update Status:</label>
                  <select
                    className="form-select form-select-sm"
                    value={complaint.status}
                    onChange={(e) => handleStatusUpdate(complaint.id, e.target.value)}
                  >
                    {statusOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        ))}

        {complaints.length === 0 && (
          <div className="col-12 text-center py-5">
            <i className="bi bi-inbox display-1 text-muted"></i>
            <h4 className="text-muted mt-3">No complaints yet</h4>
            <button 
              className="btn btn-primary mt-2"
              style={{ background: '#66b032', border: 'none' }}
              onClick={() => setShowForm(true)}
            >
              <i className="bi bi-plus-circle me-2"></i>
              Submit First Complaint
            </button>
          </div>
        )}
      </div>
    </div>
  );
}