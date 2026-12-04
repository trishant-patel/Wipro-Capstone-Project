import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AlertBanner from '../components/AlertBanner';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from || null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const errors = {};
    if (!email.trim()) {
      errors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Please enter your password.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const session = await login(email.trim(), password);
      if (redirectPath) {
        navigate(redirectPath, { replace: true });
      } else if (session.user.role === 'ADMIN') {
        navigate('/admin/courses', { replace: true });
      } else {
        navigate('/courses', { replace: true });
      }
    } catch (err) {
      setErrorMessage(err.message || 'Invalid email or password.');
      if (err.fieldErrors) {
        setFieldErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      }
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(role) {
    setFieldErrors({});
    setErrorMessage('');
    if (role === 'ADMIN') {
      setEmail('admin@skillconnect.in');
      setPassword('Admin@123');
    } else {
      setEmail('student@skillconnect.in');
      setPassword('Student@123');
    }
  }

  return (
    <div className="auth-center">
      <div className="auth-header">
        <h1 className="auth-title">Sign in to SkillConnect</h1>
        <p className="auth-subtitle">Enter your student or administrator credentials.</p>
      </div>

      <div className="auth-card">
        <AlertBanner type="error" message={errorMessage} onClose={() => setErrorMessage('')} />

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">Email address</label>
            <input
              id="login-email"
              type="email"
              className={`form-control${fieldErrors.email ? ' invalid' : ''}`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              autoComplete="email"
            />
            {fieldErrors.email && <div className="field-error">{fieldErrors.email}</div>}
          </div>

          <div className="form-group">
            <div className="label-row">
              <label htmlFor="login-password" className="form-label" style={{ marginBottom: 0 }}>
                Password
              </label>
              <button
                type="button"
                className="text-toggle-btn"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              className={`form-control${fieldErrors.password ? ' invalid' : ''}`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              autoComplete="current-password"
            />
            {fieldErrors.password && <div className="field-error">{fieldErrors.password}</div>}
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="auth-demo-strip">
          <div>Quick fill demo credentials:</div>
          <div className="auth-demo-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => fillDemo('STUDENT')}>
              Student Demo
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => fillDemo('ADMIN')}>
              Admin Demo
            </button>
          </div>
        </div>
      </div>

      <div className="auth-footer-box">
        New student? <Link to="/register">Create an account</Link>
      </div>
    </div>
  );
}
