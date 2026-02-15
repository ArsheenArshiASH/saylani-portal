import React, { useState, useEffect } from 'react';
import { collection, addDoc, query, onSnapshot, doc, updateDoc, deleteDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db, auth } from '../config/firebase.config';
import { onAuthStateChanged } from 'firebase/auth';

export default function Volunteer() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [volunteers, setVolunteers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [volunteerData, setVolunteerData] = useState({
    fullName: '',
    studentId: '',
    email: '',
    phone: '',
    campus: '',
    event: '',
    availabilityDate: '',
    availabilityTime: '',
    skills: '',
    experience: '',
    motivation: '',
    status: 'pending'
  });
  const [message, setMessage] = useState('');

  // Campus options
  const campuses = [
    { value: 'main', label: '🏛️ Main Campus - Karachi' },
    { value: 'north', label: '🏫 North Campus - Karachi' },
    { value: 'lahore', label: '🏢 Lahore Campus' },
    { value: 'islamabad', label: '🏛️ Islamabad Campus' },
    { value: 'rawalpindi', label: '🏫 Rawalpindi Campus' },
    { value: 'multan', label: '🏢 Multan Campus' },
    { value: 'faisalabad', label: '🏫 Faisalabad Campus' },
    { value: 'hyderabad', label: '🏛️ Hyderabad Campus' },
    { value: 'quetta', label: '🏢 Quetta Campus' },
    { value: 'peshawar', label: '🏫 Peshawar Campus' }
  ];

  // Event options
  const events = [
    { value: 'tech-workshop', label: '💻 Tech Workshop' },
    { value: 'career-fair', label: '📊 Career Fair' },
    { value: 'community-service', label: '🤝 Community Service' },
    { value: 'fundraising', label: '💰 Fundraising Event' },
    { value: 'orientation', label: '🎓 Orientation Day' },
    { value: 'sports-gala', label: '⚽ Sports Gala' },
    { value: 'cultural-fest', label: '🎭 Cultural Fest' },
    { value: 'blood-donation', label: '🩸 Blood Donation Camp' },
    { value: 'teaching-assistant', label: '📚 Teaching Assistant' },
    { value: 'event-management', label: '🎪 Event Management' },
    { value: 'photography', label: '📸 Photography' },
    { value: 'social-media', label: '📱 Social Media' },
    { value: 'first-aid', label: '🏥 First Aid' },
    { value: 'security', label: '🛡️ Security' },
    { value: 'food-service', label: '🍽️ Food Service' }
  ];

  // Status options for admin
  const statusOptions = [
    { value: 'pending', label: '⏳ Pending', color: '#ffc107' },
    { value: 'approved', label: '✅ Approved', color: '#28a745' },
    { value: 'rejected', label: '❌ Rejected', color: '#dc3545' },
    { value: 'completed', label: '🎉 Completed', color: '#0057a8' }
  ];

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      
      // Check if user is admin
      if (user) {
        // You can set admin emails here
        const adminEmails = ['admin@saylani.com', 'admin@saylanihub.pk'];
        setIsAdmin(adminEmails.includes(user.email));
      }
      
      setLoading(false);
    });

    // Real-time volunteers list
    const q = query(
      collection(db, 'volunteers'), 
      orderBy('createdAt', 'desc')
    );
    
    const unsubscribeVolunteers = onSnapshot(q, (snapshot) => {
      const volunteersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate()
      }));
      setVolunteers(volunteersData);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeVolunteers();
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentUser) {
      setMessage('You must be logged in to register as a volunteer');
      return;
    }

    // Validation
    if (!volunteerData.fullName || !volunteerData.studentId || !volunteerData.campus || 
        !volunteerData.event || !volunteerData.availabilityDate) {
      setMessage('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, 'volunteers'), {
        ...volunteerData,
        userId: currentUser.uid,
        userEmail: currentUser.email,
        registeredAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      setMessage('Volunteer registration submitted successfully!');
      setVolunteerData({
        fullName: '',
        studentId: '',
        email: '',
        phone: '',
        campus: '',
        event: '',
        availabilityDate: '',
        availabilityTime: '',
        skills: '',
        experience: '',
        motivation: '',
        status: 'pending'
      });
      setShowForm(false);
      
      setTimeout(() => setMessage(''), 3000);
      
    } catch (error) {
      setMessage('Error registering: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (volunteerId, newStatus) => {
    try {
      await updateDoc(doc(db, 'volunteers', volunteerId), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleDelete = async (volunteerId) => {
    if (window.confirm('Are you sure you want to delete this volunteer registration?')) {
      try {
        await deleteDoc(doc(db, 'volunteers', volunteerId));
      } catch (error) {
        console.error('Error deleting:', error);
      }
    }
  };

  const getStatusBadge = (status) => {
    const s = statusOptions.find(s => s.value === status);
    return s ? { color: s.color, label: s.label } : { color: '#6c757d', label: '⚪ Unknown' };
  };

  const getCampusLabel = (campusValue) => {
    const campus = campuses.find(c => c.value === campusValue);
    return campus ? campus.label : campusValue;
  };

  const getEventLabel = (eventValue) => {
    const event = events.find(e => e.value === eventValue);
    return event ? event.label : eventValue;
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
      {/* Header */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <h2 style={{ color: '#0057a8' }}>
              <i className="bi bi-person-raised-hand me-2 fs-4"></i>
              Volunteer Registration
            </h2>
            {!isAdmin && (
              <button 
                className="btn w-50"
                style={{ 
                  background: 'linear-gradient(135deg, #66b032 0%, #0057a8 100%)',
                  color: 'white',
                  border: 'none'
                }}
                onClick={() => setShowForm(!showForm)}
              >
                <i className={`bi ${showForm ? 'bi-dash-circle' : 'bi-plus-circle'} me-2`}></i>
                {showForm ? 'Close Form' : 'Register as Volunteer'}
              </button>
            )}
          </div>
          {isAdmin && (
            <p className="text-muted mt-2">
              <i className="bi bi-shield-lock me-2" style={{ color: '#66b032' }}></i>
              Admin View: You can manage all volunteer registrations
            </p>
          )}
        </div>
      </div>

      {/* Registration Form */}
      {showForm && !isAdmin && (
        <div className="row mb-4">
          <div className="col-md-10 mx-auto">
            <div className="card shadow">
              <div className="card-header" style={{ background: '#0057a8', color: 'white' }}>
                <h4 className="mb-0">
                  <i className="bi bi-pencil-square me-2"></i>
                  Volunteer Registration Form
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
                    {/* Personal Information */}
                    <div className="col-12 mb-3">
                      <h5 className="border-bottom pb-2" style={{ color: '#66b032' }}>
                        <i className="bi bi-person-badge me-2"></i>
                        Personal Information
                      </h5>
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-bold">
                        Full Name <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Enter your full name"
                        value={volunteerData.fullName}
                        onChange={(e) => setVolunteerData({...volunteerData, fullName: e.target.value})}
                        required
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-bold">
                        Student ID <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g., SMIT-2024-001"
                        value={volunteerData.studentId}
                        onChange={(e) => setVolunteerData({...volunteerData, studentId: e.target.value})}
                        required
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-bold">Email Address</label>
                      <input
                        type="email"
                        className="form-control"
                        placeholder="your@email.com"
                        value={volunteerData.email}
                        onChange={(e) => setVolunteerData({...volunteerData, email: e.target.value})}
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-bold">Phone Number</label>
                      <input
                        type="tel"
                        className="form-control"
                        placeholder="03XX-XXXXXXX"
                        value={volunteerData.phone}
                        onChange={(e) => setVolunteerData({...volunteerData, phone: e.target.value})}
                      />
                    </div>

                    {/* Campus Selection */}
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-bold">
                        Campus <span className="text-danger">*</span>
                      </label>
                      <select
                        className="form-select"
                        value={volunteerData.campus}
                        onChange={(e) => setVolunteerData({...volunteerData, campus: e.target.value})}
                        required
                      >
                        <option value="">Select your campus...</option>
                        {campuses.map(campus => (
                          <option key={campus.value} value={campus.value}>
                            {campus.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Event Selection */}
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-bold">
                        Event <span className="text-danger">*</span>
                      </label>
                      <select
                        className="form-select"
                        value={volunteerData.event}
                        onChange={(e) => setVolunteerData({...volunteerData, event: e.target.value})}
                        required
                      >
                        <option value="">Select event...</option>
                        {events.map(event => (
                          <option key={event.value} value={event.value}>
                            {event.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Availability */}
                    <div className="col-12 mb-3">
                      <h5 className="border-bottom pb-2" style={{ color: '#66b032' }}>
                        <i className="bi bi-calendar-check me-2"></i>
                        Availability
                      </h5>
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-bold">
                        Availability Date <span className="text-danger">*</span>
                      </label>
                      <input
                        type="date"
                        className="form-control"
                        value={volunteerData.availabilityDate}
                        onChange={(e) => setVolunteerData({...volunteerData, availabilityDate: e.target.value})}
                        min={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-bold">Preferred Time</label>
                      <input
                        type="time"
                        className="form-control"
                        value={volunteerData.availabilityTime}
                        onChange={(e) => setVolunteerData({...volunteerData, availabilityTime: e.target.value})}
                      />
                    </div>

                    {/* Skills & Experience */}
                    <div className="col-12 mb-3">
                      <h5 className="border-bottom pb-2" style={{ color: '#66b032' }}>
                        <i className="bi bi-stars me-2"></i>
                        Skills & Experience
                      </h5>
                    </div>

                    <div className="col-md-12 mb-3">
                      <label className="form-label fw-bold">Skills</label>
                      <textarea
                        className="form-control"
                        rows="2"
                        placeholder="List any relevant skills (e.g., communication, first aid, technical skills)"
                        value={volunteerData.skills}
                        onChange={(e) => setVolunteerData({...volunteerData, skills: e.target.value})}
                      ></textarea>
                    </div>

                    <div className="col-md-12 mb-3">
                      <label className="form-label fw-bold">Previous Volunteer Experience</label>
                      <textarea
                        className="form-control"
                        rows="2"
                        placeholder="Tell us about any previous volunteer work"
                        value={volunteerData.experience}
                        onChange={(e) => setVolunteerData({...volunteerData, experience: e.target.value})}
                      ></textarea>
                    </div>

                    <div className="col-md-12 mb-3">
                      <label className="form-label fw-bold">Why do you want to volunteer?</label>
                      <textarea
                        className="form-control"
                        rows="2"
                        placeholder="Share your motivation..."
                        value={volunteerData.motivation}
                        onChange={(e) => setVolunteerData({...volunteerData, motivation: e.target.value})}
                      ></textarea>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="d-grid gap-2 mt-3">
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
                          Registering...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-check-circle me-2"></i>
                          Register as Volunteer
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

      {/* Volunteers List - Admin View */}
      {isAdmin ? (
        <div className="row">
          <div className="col-12">
            <h3 className="mb-4" style={{ color: '#0057a8' }}>
              <i className="bi bi-people-fill me-2"></i>
              Volunteer Registrations ({volunteers.length})
            </h3>
          </div>

          {/* Stats Cards */}
          <div className="col-12 mb-4">
            <div className="row">
              <div className="col-md-3 mb-2">
                <div className="card bg-warning text-dark">
                  <div className="card-body text-center">
                    <h5>⏳ Pending</h5>
                    <h3>{volunteers.filter(v => v.status === 'pending').length}</h3>
                  </div>
                </div>
              </div>
              <div className="col-md-3 mb-2">
                <div className="card bg-success text-white">
                  <div className="card-body text-center">
                    <h5>✅ Approved</h5>
                    <h3>{volunteers.filter(v => v.status === 'approved').length}</h3>
                  </div>
                </div>
              </div>
              <div className="col-md-3 mb-2">
                <div className="card bg-primary text-white" style={{ background: '#0057a8' }}>
                  <div className="card-body text-center">
                    <h5>🎉 Completed</h5>
                    <h3>{volunteers.filter(v => v.status === 'completed').length}</h3>
                  </div>
                </div>
              </div>
              <div className="col-md-3 mb-2">
                <div className="card bg-danger text-white">
                  <div className="card-body text-center">
                    <h5>❌ Rejected</h5>
                    <h3>{volunteers.filter(v => v.status === 'rejected').length}</h3>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Volunteers Table */}
          <div className="col-12">
            <div className="table-responsive">
              <table className="table table-hover table-striped">
                <thead className="table-dark">
                  <tr>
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
                  {volunteers.map((volunteer, index) => (
                    <tr key={volunteer.id}>
                      <td>{index + 1}</td>
                      <td>
                        <strong>{volunteer.fullName}</strong><br />
                        <small className="text-muted">{volunteer.email}</small>
                      </td>
                      <td>{volunteer.studentId}</td>
                      <td>{getCampusLabel(volunteer.campus)}</td>
                      <td>{getEventLabel(volunteer.event)}</td>
                      <td>
                        {volunteer.availabilityDate && (
                          <>
                            <i className="bi bi-calendar me-1"></i>
                            {new Date(volunteer.availabilityDate).toLocaleDateString()}
                            {volunteer.availabilityTime && (
                              <><br /><i className="bi bi-clock me-1"></i>{volunteer.availabilityTime}</>
                            )}
                          </>
                        )}
                      </td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          style={{
                            backgroundColor: getStatusBadge(volunteer.status).color,
                            color: 'white'
                          }}
                          value={volunteer.status}
                          onChange={(e) => handleStatusUpdate(volunteer.id, e.target.value)}
                        >
                          {statusOptions.map(option => (
                            <option key={option.value} value={option.value} style={{ backgroundColor: 'white', color: 'black' }}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <button 
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(volunteer.id)}
                        >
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
      ) : (
        /* User's Volunteer History */
        <div className="row">
          <div className="col-12">
            <h3 className="mb-4" style={{ color: '#0057a8' }}>
              <i className="bi bi-clock-history me-2"></i>
              My Volunteer History
            </h3>
          </div>
          
          {volunteers
            .filter(v => v.userId === currentUser?.uid)
            .map(volunteer => (
              <div key={volunteer.id} className="col-md-6 mb-4">
                <div className="card">
                  <div className="card-header d-flex justify-content-between align-items-center">
                    <span className="fw-bold">{getEventLabel(volunteer.event)}</span>
                    <span className="badge" style={{ 
                      backgroundColor: getStatusBadge(volunteer.status).color,
                      color: 'white',
                      padding: '8px 12px'
                    }}>
                      {getStatusBadge(volunteer.status).label}
                    </span>
                  </div>
                  <div className="card-body">
                    <p className="mb-2">
                      <i className="bi bi-building me-2" style={{ color: '#66b032' }}></i>
                      {getCampusLabel(volunteer.campus)}
                    </p>
                    <p className="mb-2">
                      <i className="bi bi-calendar-check me-2" style={{ color: '#66b032' }}></i>
                      {new Date(volunteer.availabilityDate).toLocaleDateString()}
                      {volunteer.availabilityTime && ` at ${volunteer.availabilityTime}`}
                    </p>
                    {volunteer.skills && (
                      <p className="mb-2">
                        <i className="bi bi-stars me-2" style={{ color: '#66b032' }}></i>
                        {volunteer.skills}
                      </p>
                    )}
                    <small className="text-muted">
                      Registered on: {volunteer.createdAt?.toLocaleDateString()}
                    </small>
                  </div>
                </div>
              </div>
            ))}

          {volunteers.filter(v => v.userId === currentUser?.uid).length === 0 && (
            <div className="col-12 text-center py-5">
              <i className="bi bi-people display-1 text-muted"></i>
              <h4 className="text-muted mt-3">No volunteer registrations yet</h4>
              <button 
                className="btn btn-primary mt-2"
                style={{ background: '#66b032', border: 'none' }}
                onClick={() => setShowForm(true)}
              >
                <i className="bi bi-plus-circle me-2"></i>
                Register as Volunteer
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}