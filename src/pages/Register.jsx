import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import '../styles/Auth.css';

export default function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    document.title = 'Register | Luxe Auto';
  }, []);

  const clearErrors = () => {
    setFieldErrors({});
    setFormError('');
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    const fieldKey = id === 'confirm-password' ? 'confirmPassword' : id;
    setFormData((prev) => ({ ...prev, [fieldKey]: value }));

    if (fieldErrors[fieldKey]) {
      setFieldErrors((prev) => ({ ...prev, [fieldKey]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    clearErrors();

    const nameTrim = formData.name.trim();
    const emailTrim = formData.email.trim();
    const phoneTrim = formData.phone.trim();
    const { password, confirmPassword } = formData;

    const errors = {};
    let valid = true;

    if (!nameTrim) {
      errors.name = 'Full name is required';
      valid = false;
    }
    if (!emailTrim || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      errors.email = 'A valid email is required';
      valid = false;
    }
    if (!phoneTrim) {
      errors.phone = 'Phone number is required';
      valid = false;
    }
    if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
      valid = false;
    }
    if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
      valid = false;
    }

    if (!valid) {
      setFieldErrors(errors);
      return;
    }

    // Check for existing account
    const users = JSON.parse(localStorage.getItem('luxeAutoUsers') || '[]');
    if (users.find((u) => u.email.toLowerCase() === emailTrim.toLowerCase())) {
      setFormError('An account with this email already exists. Sign in instead.');
      return;
    }

    // Save new user
    users.push({
      name: nameTrim,
      email: emailTrim,
      phone: phoneTrim,
      password
    });
    localStorage.setItem('luxeAutoUsers', JSON.stringify(users));

    // Auto-login
    localStorage.setItem('luxeAutoCurrentUser', JSON.stringify({ name: nameTrim, email: emailTrim }));

    // Show success and redirect
    setIsSuccess(true);
    setFormSuccess('Account created! Welcome, ' + nameTrim.split(' ')[0] + '. Redirecting...');
    setTimeout(() => {
      navigate('/');
    }, 1500);
  };

  return (
    <div className="page-auth">
      {/* Navbar */}
      <Navbar />

      {/* Register Page */}
      <div className="auth-page">
        <div className="auth-wrapper">
          <div className="auth-header">
            <h2>Join the Elite</h2>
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
            style={{ display: isSuccess ? 'block' : 'none' }}
          >
            {formSuccess}
          </div>

          {!isSuccess && (
            <form
              action="#"
              method="POST"
              className="auth-form"
              id="registerForm"
              noValidate
              onSubmit={handleSubmit}
            >
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  type="text"
                  id="name"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={fieldErrors.name ? 'input-error' : ''}
                />
                {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  type="email"
                  id="email"
                  placeholder="Enter your email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={fieldErrors.email ? 'input-error' : ''}
                />
                {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <input
                  type="tel"
                  id="phone"
                  placeholder="Enter your phone number"
                  autoComplete="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  className={fieldErrors.phone ? 'input-error' : ''}
                />
                {fieldErrors.phone && <span className="field-error">{fieldErrors.phone}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  id="password"
                  placeholder="Create a password (min. 8 chars)"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  className={fieldErrors.password ? 'input-error' : ''}
                />
                <span className="password-hint">Minimum 8 characters</span>
                {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="confirm-password">Confirm Password</label>
                <input
                  type="password"
                  id="confirm-password"
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={fieldErrors.confirmPassword ? 'input-error' : ''}
                />
                {fieldErrors.confirmPassword && (
                  <span className="field-error">{fieldErrors.confirmPassword}</span>
                )}
              </div>

              <button type="submit" className="btn btn-primary btn-full">
                Create Account
              </button>
            </form>
          )}

          <div className="form-footer">
            <p>
              Already have an account? <Link to="/login">Sign In</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
