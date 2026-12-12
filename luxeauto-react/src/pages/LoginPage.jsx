import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import '../styles/auth.css';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Sign In | LuxeAuto';
    window.scrollTo(0, 0);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setFieldErrors({});
    setFormError('');
    setFormSuccess('');

    const trimmedEmail = email.trim();
    const nextErrors = {};

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address';
    }
    if (!password) {
      nextErrors.password = 'Password is required';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    const res = login(trimmedEmail, password);
    if (res.ok) {
      setFormSuccess(
        `Welcome back, ${res.user.name.split(' ')[0]}! Redirecting...`
      );
      setTimeout(() => {
        navigate('/');
      }, 1000);
    } else {
      setFormError(res.error);
      setPassword('');
    }
  };

  return (
    <>
      <Navbar />
      <div className="auth-page">
        <div className="auth-wrapper">
          <div className="auth-header">
            <h2>Welcome Back</h2>
          </div>

          {formError && <div className="form-alert error">{formError}</div>}
          {formSuccess && (
            <div className="form-alert success">{formSuccess}</div>
          )}

          <form
            className="auth-form"
            onSubmit={handleSubmit}
            style={formSuccess ? { opacity: 0.5 } : undefined}
            noValidate
          >
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                placeholder="Enter your email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={fieldErrors.email ? 'input-error' : ''}
              />
              {fieldErrors.email && (
                <span className="field-error">{fieldErrors.email}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password">
                Password
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={fieldErrors.password ? 'input-error' : ''}
              />
              {fieldErrors.password && (
                <span className="field-error">{fieldErrors.password}</span>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-full">
              Sign In
            </button>
          </form>

          <p className="auth-demo-note">
            Demo account system using browser <code>localStorage</code>.
          </p>

          <div className="form-footer">
            <p>
              Don&apos;t have an account?{' '}
              <Link to="/register">Register here</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
