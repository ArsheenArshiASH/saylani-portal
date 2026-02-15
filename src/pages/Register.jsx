import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  auth, 
  db,
  createUserWithEmailAndPassword, 
  validatePassword,
  sendEmailVerification, 
  googleProvider,
  signInWithPopup,
  doc,
  setDoc,
  serverTimestamp 
} from '../config/firebase.config';


const Register = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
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

  // Save user to Firestore with role: student
  const saveUserToFirestore = async (user, fullName) => {
    try {
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, {
        uid: user.uid,
        fullName: fullName || user.displayName || 'User',
        email: user.email,
        role: 'student',
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp(),
        emailVerified: user.emailVerified,
        photoURL: user.photoURL || null,
        provider: user.providerData[0]?.providerId || 'email'
      });
      console.log('User saved to Firestore with role: student');
    } catch (error) {
      console.error('Error saving user to Firestore:', error);
      throw error;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { fullName, email, password, confirmPassword } = formData;

    // Basic validation
    if (!fullName || !email || !password || !confirmPassword) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    // Check if passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      // Validate password strength
      const status = await validatePassword(auth, password);
      
      if (!status.isValid) {
        let passwordErrors = [];
        if (!status.containsUppercaseLetter) {
          passwordErrors.push('Password must contain an uppercase letter');
        }
        if (!status.containsDigit) {
          passwordErrors.push('Password must contain a digit');
        }
        if (!status.isLongEnough) {
          passwordErrors.push('Password must be at least 8 characters');
        }
        setError(passwordErrors.join('\n'));
        setLoading(false);
        return;
      }

      // Create user with email and password
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      const user = userCredential.user;

      // Save user to Firestore with role: student
      await saveUserToFirestore(user, fullName);

      // Send email verification
      await sendEmailVerification(user);
      
      // Show success message and redirect
      alert('Account created successfully! Please check your email for verification.');
      navigate('/Home'); // or '/verify-email' if you want them to verify first
      
    } catch (error) {
      console.error('Signup error:', error);
      
      // Handle specific Firebase errors
      if (error.code === 'auth/email-already-in-use') {
        setError('Account already exists. Please sign in instead.');
      } else if (error.code === 'auth/weak-password') {
        setError('Password is too weak. Please choose a stronger password.');
      } else if (error.code === 'auth/invalid-email') {
        setError('Invalid email address. Please check and try again.');
      } else {
        setError('An error occurred during signup. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setLoading(true);
    setError('');

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Check if user already exists in Firestore
      // If not, save with role: student
      await saveUserToFirestore(user, user.displayName);

      console.log('Google signup successful:', user);
      navigate('/Home');
      
    } catch (error) {
      console.error('Google signup error:', error);
      
      if (error.code === 'auth/popup-closed-by-user') {
        setError('Signup popup was closed. Please try again.');
      } else if (error.code === 'auth/popup-blocked') {
        setError('Popup was blocked by your browser. Please allow popups and try again.');
      } else {
        setError('An error occurred during Google signup. Please try again.');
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
              <h2>Hello!</h2>
              <p>Please signup to continue</p>

              <form id="signUpForm" className="userForm" onSubmit={handleSubmit}>
                <div>
                  <label htmlFor="fullName">Full Name</label>
                  <input
                    type="text"
                    id="fullName"
                    placeholder="Enter your full name"
                    className="formInput"
                    value={formData.fullName}
                    onChange={handleChange}
                    disabled={loading}
                    required
                  />
                </div>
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
                <div>
                  <label htmlFor="confirmPassword">Confirm Password</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    placeholder="Confirm your password"
                    className="formInput"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    disabled={loading}
                    required
                  />
                </div>

                {error && (
                  <div className="errorMessage" style={{ whiteSpace: 'pre-line' }}>
                    {error}
                  </div>
                )}
                
                <button 
                  type="submit" 
                  id="signUpBtn"
                  disabled={loading}
                >
                  {loading ? 'Creating Account...' : 'Sign Up'}
                </button>

                <div className="divider">
                  <span>or</span>
                </div>

                <button 
                  id="googleSignup" 
                  type="button" 
                  onClick={handleGoogleSignup}
                  disabled={loading}
                  className="google-btn"
                >
                  {loading ? 'Processing...' : 'Sign Up With Google'}
                </button>
              </form>
            </div>
            <div className="brand-sec">
               <h1 className="brand">Saylani Mass <span className='span'>IT</span> Hub</h1>
              <p>Already have an account?</p>
              <Link to="/login" className="auth-btn">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
