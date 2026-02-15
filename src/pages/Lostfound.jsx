import React, { useState, useEffect } from 'react';
import { db, auth, collection, addDoc, serverTimestamp } from '../config/firebase.config';
import { onAuthStateChanged } from 'firebase/auth';
import axios from 'axios';

export default function LostFound() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [postData, setPostData] = useState({
    title: '',
    category: 'lost',
    location: '',
    date: '',
    description: '',
    status: 'pending'
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  const categories = ['lost', 'found'];
  const statuses = ['pending', 'resolved', 'closed'];

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log('Auth state changed:', user); // Debug log
      setCurrentUser(user);
      setLoading(false);
    });

    // Cleanup subscription
    return () => unsubscribe();
  }, []);

  // Handle image selection and preview
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Upload to Cloudinary only
  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'mini-hackathon');
    
    try {
      const response = await axios.post(
        `https://api.cloudinary.com/v1_1/dtc8tzwkc/image/upload`,
        formData
      );
      return response.data.secure_url;
    } catch (error) {
      console.error('Error uploading to Cloudinary:', error);
      throw error;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentUser) {
      setMessage('You must be logged in to post');
      return;
    }

    if (!image) {
      setMessage('Please select an image');
      return;
    }

    setUploading(true);
    try {
      const imageUrl = await uploadToCloudinary(image);

      await addDoc(collection(db, 'lost_found_posts'), {
        ...postData,
        imageUrl,
        userId: currentUser.uid,
        userEmail: currentUser.email,
        userName: currentUser.displayName || currentUser.email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      setMessage('Post added successfully!');
      setPostData({
        title: '',
        category: 'lost',
        location: '',
        date: '',
        description: '',
        status: 'pending'
      });
      setImage(null);
      setImagePreview(null);
      
      document.getElementById('imageInput').value = '';
      
    } catch (error) {
      setMessage('Error adding post: ' + error.message);
    }
    setUploading(false);
  };

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="container mt-4 text-center">
        <div className="spinner-border" style={{ color: '#66b032' }} role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Checking authentication...</p>
      </div>
    );
  }

  // Show login message if no user
  if (!currentUser) {
    return (
      <div className="container mt-4">
        <div className="alert alert-warning">
          <h4>Please log in to report lost or found items</h4>
          <p>You need to be logged in to create posts.</p>
          <a href="/login" className="btn btn-primary">Go to Login</a>
        </div>
      </div>
    );
  }

  // Show the form if user is logged in
  return (
  <>

    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-md-8">
          {/* Show logged in user info */}
          <div className="alert alert-success mb-3">
            <i className="bi bi-check-circle-fill me-2"></i>
            Logged in as: <strong>{currentUser.email}</strong>
          </div>

          <div className="card" style={{ borderColor: '#66b032' }}>
            <div className="card-header" style={{ 
              background: 'linear-gradient(135deg, #66b032 0%, #0057a8 100%)',
              color: 'white'
            }}>
              <h3 className="mb-0">
                <i className="bi bi-plus-circle me-2"></i>
                Report Lost / Found Item
              </h3>
            </div>
            <div className="card-body">
              {message && (
                <div className={`alert ${message.includes('success') ? 'alert-success' : 'alert-danger'}`}>
                  {message}
                </div>
              )}
              
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Post Type</label>
                  <div className="btn-group w-100" role="group">
                    {categories.map(cat => (
                      <button
                        key={cat}
                        type="button"
                        className={`btn ${postData.category === cat ? 
                          (cat === 'lost' ? 'btn-danger' : 'btn-success') : 'btn-outline-secondary'}`}
                        onClick={() => setPostData({...postData, category: cat})}
                      >
                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Item Title</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., Black Laptop, Blue Wallet, etc."
                    value={postData.title}
                    onChange={(e) => setPostData({...postData, title: e.target.value})}
                    required
                  />
                </div>

                <div className="row mb-3">
                  <div className="col-md-6">
                    <label className="form-label">Location</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Where was it lost/found?"
                      value={postData.location}
                      onChange={(e) => setPostData({...postData, location: e.target.value})}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={postData.date}
                      onChange={(e) => setPostData({...postData, date: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Item Image</label>
                  <input
                    id="imageInput"
                    type="file"
                    className="form-control"
                    accept="image/*"
                    onChange={handleImageChange}
                    required
                  />
                  {imagePreview && (
                    <div className="mt-2">
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        style={{ maxWidth: '200px', maxHeight: '200px', objectFit: 'cover' }}
                        className="img-thumbnail"
                      />
                    </div>
                  )}
                  <small className="text-muted">
                    Image will be uploaded to Cloudinary
                  </small>
                </div>

                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    rows="4"
                    placeholder="Provide details about the item"
                    value={postData.description}
                    onChange={(e) => setPostData({...postData, description: e.target.value})}
                    required
                  ></textarea>
                </div>

                <div className="mb-3">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={postData.status}
                    onChange={(e) => setPostData({...postData, status: e.target.value})}
                  >
                    {statuses.map(status => (
                      <option key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <button 
                  type="submit" 
                  className="btn w-100"
                  style={{
                    background: 'linear-gradient(135deg, #66b032 0%, #0057a8 100%)',
                    color: 'white',
                    border: 'none'
                  }}
                  disabled={uploading}
                >
                  {uploading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Uploading to Cloudinary...
                    </>
                  ) : 'Submit Post'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div> 
  </> );
}