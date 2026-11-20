import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import '../styles/Auth.css';

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    document.title = 'Sign In | Luxe Auto';
  }, []);

  const clearErrors = () => {
    setFieldErrors({});
    setFormError('');
    setFormSuccess('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    clearErrors();

    const emailTrim = email.trim();
    const errors = {};
    let valid = true;

    if (!emailTrim || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      errors.email = 'Please enter a valid email address';
      valid = false;
    }
    if (!password) {
      errors.password = 'Password is required';
      valid = false;
    }

    if (!valid) {
      setFieldErrors(errors);
      return;
    }

    // Check credentials against stored users
    const users = JSON.parse(localStorage.getItem('luxeAutoUsers') || '[]');
    const user = users.find(
      (u) => u.email.toLowerCase() === emailTrim.toLowerCase() && u.password === password
    );

    if (user) {
      localStorage.setItem('luxeAutoCurrentUser', JSON.stringify({ name: user.name, email: user.email }));
      setFormSuccess('Welcome back, ' + user.name.split(' ')[0] + '! Redirecting...');
      setIsRedirecting(true);
      setTimeout(() => {
        navigate('/');
      }, 1200);
    } else {
      if (users.length === 0) {
        setFormError('No account found. Please register first.');
      } else {
        setFormError('Incorrect email or password. Please try again.');
      }
      setPassword('');
    }
  };

  return (
    <div className="page-auth">
      {/* Navbar */}
      <Navbar />

      {/* Sign In Page */}
      <div className="auth-page">
        <div className="auth-wrapper">
          <div className="auth-header">
            <h2>Welcome Back</h2>
          </div>

          <div
            className="form-alert error"
            id="formError"
            style={{ display: formError ? 'block' : 'none' }}
          >
            {formError}
          </div>

          <div
            className="form-alert success"
            id="formSuccess"
            style={{ display: formSuccess ? 'block' : 'none' }}
          >
            {formSuccess}
          </div>

          <form
            action="#"
            method="POST"
            className="auth-form"
            id="loginForm"
            noValidate
            onSubmit={handleSubmit}
            style={isRedirecting ? { opacity: 0.5 } : undefined}
          >
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                placeholder="Enter your email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
                }}
                className={fieldErrors.email ? 'input-error' : ''}
              />
              {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="password">
                Password
                <a href="#" className="forgot-link" tabIndex={-1} onClick={(e) => e.preventDefault()}>
                  Forgot password?
                </a>
              </label>
              <input
                type="password"
                id="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
                }}
                className={fieldErrors.password ? 'input-error' : ''}
              />
              {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-full">
              Sign In
            </button>
          </form>

          <div className="form-footer">
            <p>
              Don't have an account? <Link to="/register">Register here</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
