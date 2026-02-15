import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  auth, 
  db,
  signInWithEmailAndPassword, 
  googleProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  doc,
  setDoc,
  serverTimestamp 
} from '../config/firebase.config';


const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetMessage, setResetMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [id]: value
    }));
    // Clear error when user starts typing
    setError('');
  };

  // Update user's last login in Firestore
  const updateUserLastLogin = async (user) => {
    try {
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, {
        lastLogin: serverTimestamp()
      }, { merge: true }); // merge: true ensures we don't overwrite existing data
      console.log('User last login updated');
    } catch (error) {
      console.error('Error updating last login:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { email, password } = formData;

    // Basic validation
    if (!email || !password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    try {
      // Sign in with email and password
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Update last login in Firestore
      await updateUserLastLogin(user);

      // Check if email is verified (optional - you can choose to enforce this or not)
      if (!user.emailVerified) {
        // You can either warn them or still let them in
        // For now, we'll let them in but show a warning
        console.log('Email not verified');
        // Optionally, you can redirect to a verification page
        // navigate('/verify-email');
      }

      console.log('Login successful:', user);
      
      // Redirect to dashboard or home page
      navigate('/Home');
      
    } catch (error) {
      console.error('Login error:', error);
      
      // Handle specific Firebase errors
      switch (error.code) {
        case 'auth/user-not-found':
          setError('No account found with this email. Please sign up first.');
          break;
        case 'auth/wrong-password':
          setError('Incorrect password. Please try again.');
          break;
        case 'auth/invalid-email':
          setError('Invalid email address format.');
          break;
        case 'auth/user-disabled':
          setError('This account has been disabled. Please contact support.');
          break;
        case 'auth/too-many-requests':
          setError('Too many failed login attempts. Please try again later or reset your password.');
          break;
        default:
          setError('Failed to login. Please check your credentials and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignin = async () => {
    setLoading(true);
    setError('');

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Update or create user in Firestore
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, {
        uid: user.uid,
        fullName: user.displayName || 'User',
        email: user.email,
        role: 'student', // Default role
        lastLogin: serverTimestamp(),
        photoURL: user.photoURL,
        provider: 'google.com'
      }, { merge: true });

      console.log('Google login successful:', user);
      navigate('/Home');
      
    } catch (error) {
      console.error('Google login error:', error);
      
      if (error.code === 'auth/popup-closed-by-user') {
        setError('Login popup was closed. Please try again.');
      } else if (error.code === 'auth/popup-blocked') {
        setError('Popup was blocked by your browser. Please allow popups and try again.');
      } else {
        setError('An error occurred during Google login. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResetMessage('');
    setError('');

    if (!resetEmail) {
      setError('Please enter your email address');
      setLoading(false);
      return;
    }

    try {
      await sendPasswordResetEmail(auth, resetEmail);
      setResetMessage('Password reset email sent! Check your inbox.');
      setTimeout(() => {
        setShowResetModal(false);
        setResetEmail('');
        setResetMessage('');
      }, 3000);
    } catch (error) {
      console.error('Password reset error:', error);
      
      if (error.code === 'auth/user-not-found') {
        setError('No account found with this email address.');
      } else {
        setError('Failed to send reset email. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="wrapper">
        <div className="center-form">
          <div className="split">
            <div className="form-sec">
              <h2>Welcome Back!</h2>
              <p>Please sign in to continue</p>

              <form id="signInForm" className="userForm" onSubmit={handleSubmit}>
                <div>
                  <label htmlFor="email">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    placeholder="Enter your email"
                    className="formInput"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={loading}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="password">Password</label>
                  <input
                    type="password"
                    id="password"
                    placeholder="Enter your password"
                    className="formInput"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={loading}
                    required
                  />
                </div>

                <div className="forgot-password">
                  <button 
                    type="button" 
                    className="link-btn"
                    onClick={() => setShowResetModal(true)}
                    disabled={loading}
                  >
                    Forgot Password?
                  </button>
                </div>

                {error && (
                  <div className="errorMessage">
                    {error}
                  </div>
                )}
                
                <button 
                  type="submit" 
                  id="signInBtn"
                  disabled={loading}
                >
                  {loading ? 'Signing In...' : 'Sign In'}
                </button>

                <div className="divider">
                  <span>or</span>
                </div>

                <button 
                  id="googleSignin" 
                  type="button" 
                  onClick={handleGoogleSignin}
                  disabled={loading}
                  className="google-btn"
                >
                  {loading ? 'Processing...' : 'Sign In With Google'}
                </button>
              </form>
            </div>
            <div className="brand-sec">
              <h1 className="brand">Saylani Mass <span className='span'>IT</span> Hub</h1>
              <p>Don't have an account?</p>
              <Link to="/register" className="auth-btn">
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Password Reset Modal */}
      {showResetModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Reset Password</h3>
            <p>Enter your email address and we'll send you a link to reset your password.</p>
            
            <form onSubmit={handlePasswordReset}>
              <input
                type="email"
                placeholder="Enter your email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                className="formInput"
                disabled={loading}
                required
              />
              
              {resetMessage && (
                <div className="successMessage">{resetMessage}</div>
              )}
              
              {error && !resetMessage && (
                <div className="errorMessage">{error}</div>
              )}
              
              <div className="modal-actions">
                <button 
                  type="button" 
                  onClick={() => {
                    setShowResetModal(false);
                    setResetEmail('');
                    setResetMessage('');
                    setError('');
                  }}
                  className="cancel-btn"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="reset-btn"
                  disabled={loading}
                >
                  {loading ? 'Sending...' : 'Send Reset Email'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
