import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, doc, updateDoc, deleteDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db, auth } from '../config/firebase.config';
import { onAuthStateChanged } from 'firebase/auth';

export default function Dashboard() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [volunteers, setVolunteers] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [lostItems, setLostItems] = useState([]);
  const [activeTab, setActiveTab] = useState('volunteers');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedVolunteer, setSelectedVolunteer] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  // Check if user is admin
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      
      // Check if user is admin
      if (user) {
        const adminEmails = ['admin@saylani.com', 'admin@saylanihub.pk', 'ash1@gmail.com'];
        if (!adminEmails.includes(user.email)) {
          // Redirect non-admin users
          window.location.href = '/';
        }
      } else {
        window.location.href = '/login';
      }
      
      setLoading(false);
    });

    return () => unsubscribeAuth();
  }, []);

  // Fetch volunteers
  useEffect(() => {
    const q = query(collection(db, 'volunteers'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate()
      }));
      setVolunteers(data);
    });

    return () => unsubscribe();
  }, []);

  // Fetch complaints
  useEffect(() => {
    const q = query(collection(db, 'complaints'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate()
      }));
      setComplaints(data);
    });

    return () => unsubscribe();
  }, []);

  // Fetch lost & found items
  useEffect(() => {
    const q = query(collection(db, 'lost_found_posts'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate()
      }));
      setLostItems(data);
    });

    return () => unsubscribe();
  }, []);

  // Handle volunteer status update
  const handleVolunteerStatus = async (volunteerId, newStatus) => {
    try {
      await updateDoc(doc(db, 'volunteers', volunteerId), {
        status: newStatus,
        updatedAt: serverTimestamp(),
        reviewedBy: currentUser?.email,
        reviewedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Error updating status: ' + error.message);
    }
  };

  // Handle delete volunteer
  const handleDeleteVolunteer = async (volunteerId) => {
    if (window.confirm('Are you sure you want to delete this volunteer registration?')) {
      try {
        await deleteDoc(doc(db, 'volunteers', volunteerId));
      } catch (error) {
        console.error('Error deleting:', error);
        alert('Error deleting: ' + error.message);
      }
    }
  };

  // Handle bulk actions
  const handleBulkAction = async (action) => {
    const selectedVolunteers = volunteers.filter(v => 
      document.getElementById(`checkbox-${v.id}`)?.checked
    );

    if (selectedVolunteers.length === 0) {
      alert('Please select at least one volunteer');
      return;
    }

    if (!window.confirm(`Are you sure you want to ${action} ${selectedVolunteers.length} volunteer(s)?`)) {
      return;
    }

    try {
      for (const volunteer of selectedVolunteers) {
        await updateDoc(doc(db, 'volunteers', volunteer.id), {
          status: action,
          updatedAt: serverTimestamp(),
          reviewedBy: currentUser?.email,
          reviewedAt: serverTimestamp()
        });
      }
      alert(`Successfully ${action}ed ${selectedVolunteers.length} volunteer(s)`);
    } catch (error) {
      console.error('Error in bulk action:', error);
      alert('Error in bulk action: ' + error.message);
    }
  };

  // Filter volunteers
  const filteredVolunteers = volunteers.filter(volunteer => {
    const matchesSearch = 
      volunteer.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      volunteer.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      volunteer.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || volunteer.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  // Get status badge color
  const getStatusBadge = (status) => {
    switch(status) {
      case 'pending': return { bg: '#ffc107', text: 'dark', label: '⏳ Pending' };
      case 'approved': return { bg: '#28a745', text: 'white', label: '✅ Approved' };
      case 'rejected': return { bg: '#dc3545', text: 'white', label: '❌ Rejected' };
      case 'completed': return { bg: '#0057a8', text: 'white', label: '🎉 Completed' };
      default: return { bg: '#6c757d', text: 'white', label: '⚪ Unknown' };
    }
  };

  // Get campus label
  const getCampusLabel = (campusValue) => {
    const campuses = {
      'main': '🏛️ Main Campus - Karachi',
      'north': '🏫 North Campus - Karachi',
      'lahore': '🏢 Lahore Campus',
      'islamabad': '🏛️ Islamabad Campus',
      'rawalpindi': '🏫 Rawalpindi Campus',
      'multan': '🏢 Multan Campus',
      'faisalabad': '🏫 Faisalabad Campus',
      'hyderabad': '🏛️ Hyderabad Campus',
      'quetta': '🏢 Quetta Campus',
      'peshawar': '🏫 Peshawar Campus'
    };
    return campuses[campusValue] || campusValue;
  };

  // Get event label
  const getEventLabel = (eventValue) => {
    const events = {
      'tech-workshop': '💻 Tech Workshop',
      'career-fair': '📊 Career Fair',
      'community-service': '🤝 Community Service',
      'fundraising': '💰 Fundraising Event',
      'orientation': '🎓 Orientation Day',
      'sports-gala': '⚽ Sports Gala',
      'cultural-fest': '🎭 Cultural Fest',
      'blood-donation': '🩸 Blood Donation Camp',
      'teaching-assistant': '📚 Teaching Assistant',
      'event-management': '🎪 Event Management',
      'photography': '📸 Photography',
      'social-media': '📱 Social Media',
      'first-aid': '🏥 First Aid',
      'security': '🛡️ Security',
      'food-service': '🍽️ Food Service'
    };
    return events[eventValue] || eventValue;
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
    <div className="container-fluid my-4">
      {/* Header */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 style={{ color: '#0057a8' }}>
                <i className="bi bi-shield-lock-fill me-2"></i>
                Admin Dashboard
              </h2>
              <p className="text-muted">
                <i className="bi bi-person-circle me-2"></i>
                Logged in as: <strong>{currentUser?.email}</strong>
              </p>
            </div>
            <div className="d-flex gap-2">
              <span className="badge" style={{ background: '#66b032', color: 'white', padding: '10px' }}>
                <i className="bi bi-people-fill me-2"></i>
                {volunteers.length} Volunteers
              </span>
              <span className="badge" style={{ background: '#0057a8', color: 'white', padding: '10px' }}>
                <i className="bi bi-exclamation-triangle-fill me-2"></i>
                {complaints.length} Complaints
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="row mb-4">
        <div className="col-12">
          <ul className="nav nav-tabs">
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'volunteers' ? 'active' : ''}`}
                style={{ color: activeTab === 'volunteers' ? '#66b032' : '#0057a8' }}
                onClick={() => setActiveTab('volunteers')}
              >
                <i className="bi bi-people-fill me-2"></i>
                Volunteers {volunteers.length > 0 && `(${volunteers.length})`}
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'complaints' ? 'active' : ''}`}
                style={{ color: activeTab === 'complaints' ? '#66b032' : '#0057a8' }}
                onClick={() => setActiveTab('complaints')}
              >
                <i className="bi bi-exclamation-triangle-fill me-2"></i>
                Complaints {complaints.length > 0 && `(${complaints.length})`}
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'lostfound' ? 'active' : ''}`}
                style={{ color: activeTab === 'lostfound' ? '#66b032' : '#0057a8' }}
                onClick={() => setActiveTab('lostfound')}
              >
                <i className="bi bi-search me-2"></i>
                Lost & Found {lostItems.length > 0 && `(${lostItems.length})`}
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* Volunteers Tab */}
      {activeTab === 'volunteers' && (
        <>
          {/* Stats Cards */}
          <div className="row mb-4">
            <div className="col-md-3 mb-3">
              <div className="card bg-warning text-dark">
                <div className="card-body">
                  <h6>⏳ Pending</h6>
                  <h3>{volunteers.filter(v => v.status === 'pending').length}</h3>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-3">
              <div className="card bg-success text-white">
                <div className="card-body">
                  <h6>✅ Approved</h6>
                  <h3>{volunteers.filter(v => v.status === 'approved').length}</h3>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-3">
              <div className="card" style={{ background: '#0057a8', color: 'white' }}>
                <div className="card-body">
                  <h6>🎉 Completed</h6>
                  <h3>{volunteers.filter(v => v.status === 'completed').length}</h3>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-3">
              <div className="card bg-danger text-white">
                <div className="card-body">
                  <h6>❌ Rejected</h6>
                  <h3>{volunteers.filter(v => v.status === 'rejected').length}</h3>
                </div>
              </div>
            </div>
          </div>

          {/* Search and Filter Bar */}
          <div className="row mb-4">
            <div className="col-md-4">
              <div className="input-group">
                <span className="input-group-text" style={{ background: '#66b032', color: 'white' }}>
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by name, ID, or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-3">
              <select
                className="form-select"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="pending">⏳ Pending</option>
                <option value="approved">✅ Approved</option>
                <option value="rejected">❌ Rejected</option>
                <option value="completed">🎉 Completed</option>
              </select>
            </div>
            <div className="col-md-5 text-end">
              <button 
                className="btn btn-success me-2"
                style={{ background: '#28a745' }}
                onClick={() => handleBulkAction('approved')}
              >
                <i className="bi bi-check-all me-2"></i>
                Approve Selected
              </button>
              <button 
                className="btn btn-danger me-2"
                onClick={() => handleBulkAction('rejected')}
              >
                <i className="bi bi-x-circle me-2"></i>
                Reject Selected
              </button>
              <button 
                className="btn btn-primary"
                style={{ background: '#0057a8' }}
                onClick={() => window.print()}
              >
                <i className="bi bi-printer me-2"></i>
                Print
              </button>
            </div>
          </div>

          {/* Volunteers Table */}
          <div className="row">
            <div className="col-12">
              <div className="table-responsive">
                <table className="table table-hover table-striped">
                  <thead style={{ background: '#0057a8', color: 'white' }}>
                    <tr>
                      <th>
                        <input type="checkbox" id="selectAll" />
                      </th>
                      <th>#</th>
                      <th>Full Name</th>
                      <th>Student ID</th>
                      <th>Campus</th>
                      <th>Event</th>
                      <th>Availability</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredVolunteers.map((volunteer, index) => {
                      const status = getStatusBadge(volunteer.status);
                      return (
                        <tr key={volunteer.id}>
                          <td>
                            <input type="checkbox" id={`checkbox-${volunteer.id}`} />
                          </td>
                          <td>{index + 1}</td>
                          <td>
                            <strong>{volunteer.fullName}</strong>
                            <br />
                            <small className="text-muted">{volunteer.email}</small>
                          </td>
                          <td>{volunteer.studentId}</td>
                          <td>{getCampusLabel(volunteer.campus)}</td>
                          <td>{getEventLabel(volunteer.event)}</td>
                          <td>
                            <i className="bi bi-calendar me-1"></i>
                            {new Date(volunteer.availabilityDate).toLocaleDateString()}
                            {volunteer.availabilityTime && (
                              <><br /><i className="bi bi-clock me-1"></i>{volunteer.availabilityTime}</>
                            )}
                          </td>
                          <td>
                            <span className="badge" style={{ 
                              backgroundColor: status.bg,
                              color: status.text,
                              padding: '8px 12px'
                            }}>
                              {status.label}
                            </span>
                          </td>
                          <td>
                            <div className="btn-group" role="group">
                              <button
                                className="btn btn-sm btn-success"
                                onClick={() => handleVolunteerStatus(volunteer.id, 'approved')}
                                title="Approve"
                              >
                                <i className="bi bi-check-lg"></i>
                              </button>
                              <button
                                className="btn btn-sm btn-warning"
                                onClick={() => setSelectedVolunteer(volunteer) || setShowDetailsModal(true)}
                                title="View Details"
                              >
                                <i className="bi bi-eye"></i>
                              </button>
                              <button
                                className="btn btn-sm btn-danger"
                                onClick={() => handleDeleteVolunteer(volunteer.id)}
                                title="Delete"
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                              <button
                                className="btn btn-sm btn-secondary"
                                onClick={() => handleVolunteerStatus(volunteer.id, 'rejected')}
                                title="Reject"
                              >
                                <i className="bi bi-x-lg"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {filteredVolunteers.length === 0 && (
                  <div className="text-center py-5">
                    <i className="bi bi-inbox display-1 text-muted"></i>
                    <h4 className="text-muted mt-3">No volunteers found</h4>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Complaints Tab */}
      {activeTab === 'complaints' && (
        <div className="row">
          <div className="col-12">
            <div className="table-responsive">
              <table className="table table-hover">
                <thead style={{ background: '#0057a8', color: 'white' }}>
                  <tr>
                    <th>#</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>User</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((complaint, index) => (
                    <tr key={complaint.id}>
                      <td>{index + 1}</td>
                      <td>{complaint.title}</td>
                      <td>{complaint.category}</td>
                      <td>
                        <span className={`badge bg-${
                          complaint.priority === 'urgent' ? 'danger' :
                          complaint.priority === 'high' ? 'warning' :
                          complaint.priority === 'medium' ? 'info' : 'secondary'
                        }`}>
                          {complaint.priority}
                        </span>
                      </td>
                      <td>{complaint.userName}</td>
                      <td>
                        <span className={`badge bg-${
                          complaint.status === 'pending' ? 'warning' :
                          complaint.status === 'in-progress' ? 'info' :
                          complaint.status === 'resolved' ? 'success' : 'danger'
                        }`}>
                          {complaint.status}
                        </span>
                      </td>
                      <td>{complaint.createdAt?.toLocaleDateString()}</td>
                      <td>
                        <button className="btn btn-sm btn-primary me-1">
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button className="btn btn-sm btn-danger">
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Lost & Found Tab */}
      {activeTab === 'lostfound' && (
        <div className="row">
          <div className="col-12">
            <div className="table-responsive">
              <table className="table table-hover">
                <thead style={{ background: '#0057a8', color: 'white' }}>
                  <tr>
                    <th>#</th>
                    <th>Image</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Location</th>
                    <th>User</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {lostItems.map((item, index) => (
                    <tr key={item.id}>
                      <td>{index + 1}</td>
                      <td>
                        {item.imageUrl && (
                          <img 
                            src={item.imageUrl} 
                            alt={item.title}
                            style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                            className="rounded"
                          />
                        )}
                      </td>
                      <td>{item.title}</td>
                      <td>
                        <span className={`badge ${item.category === 'lost' ? 'bg-danger' : 'bg-success'}`}>
                          {item.category}
                        </span>
                      </td>
                      <td>{item.location}</td>
                      <td>{item.userName}</td>
                      <td>
                        <span className={`badge bg-${
                          item.status === 'pending' ? 'warning' :
                          item.status === 'resolved' ? 'success' : 'secondary'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td>{new Date(item.date).toLocaleDateString()}</td>
                      <td>
                        <button className="btn btn-sm btn-danger">
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Volunteer Details Modal */}
      {showDetailsModal && selectedVolunteer && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header" style={{ background: '#0057a8', color: 'white' }}>
                <h5 className="modal-title">
                  <i className="bi bi-person-badge me-2"></i>
                  Volunteer Details
                </h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={() => setShowDetailsModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="fw-bold">Full Name:</label>
                    <p>{selectedVolunteer.fullName}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="fw-bold">Student ID:</label>
                    <p>{selectedVolunteer.studentId}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="fw-bold">Email:</label>
                    <p>{selectedVolunteer.email || 'Not provided'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="fw-bold">Phone:</label>
                    <p>{selectedVolunteer.phone || 'Not provided'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="fw-bold">Campus:</label>
                    <p>{getCampusLabel(selectedVolunteer.campus)}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="fw-bold">Event:</label>
                    <p>{getEventLabel(selectedVolunteer.event)}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="fw-bold">Availability Date:</label>
                    <p>{new Date(selectedVolunteer.availabilityDate).toLocaleDateString()}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="fw-bold">Availability Time:</label>
                    <p>{selectedVolunteer.availabilityTime || 'Not specified'}</p>
                  </div>
                  <div className="col-12 mb-3">
                    <label className="fw-bold">Skills:</label>
                    <p>{selectedVolunteer.skills || 'Not provided'}</p>
                  </div>
                  <div className="col-12 mb-3">
                    <label className="fw-bold">Experience:</label>
                    <p>{selectedVolunteer.experience || 'Not provided'}</p>
                  </div>
                  <div className="col-12 mb-3">
                    <label className="fw-bold">Motivation:</label>
                    <p>{selectedVolunteer.motivation || 'Not provided'}</p>
                  </div>
                  <div className="col-12 mb-3">
                    <label className="fw-bold">Registration Date:</label>
                    <p>{selectedVolunteer.createdAt?.toLocaleString()}</p>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  className="btn btn-success"
                  onClick={() => {
                    handleVolunteerStatus(selectedVolunteer.id, 'approved');
                    setShowDetailsModal(false);
                  }}
                >
                  <i className="bi bi-check-lg me-2"></i>
                  Approve
                </button>
                <button 
                  className="btn btn-danger"
                  onClick={() => {
                    handleVolunteerStatus(selectedVolunteer.id, 'rejected');
                    setShowDetailsModal(false);
                  }}
                >
                  <i className="bi bi-x-lg me-2"></i>
                  Reject
                </button>
                <button 
                  className="btn btn-secondary"
                  onClick={() => setShowDetailsModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}