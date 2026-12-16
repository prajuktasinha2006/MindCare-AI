import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck, UserPlus } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useApp } from '../context/AppContext';
import '../styles/auth.css';

export default function RegisterPage() {
  const { register, loginDemo, isSyncing } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Please choose a password of at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    const res = await register({ name, email, password });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate('/dashboard');
  };

  const handleDemo = async () => {
    const res = await loginDemo();
    if (res?.ok) {
      navigate('/dashboard');
    } else {
      setError(res?.error || 'Could not enter demo workspace.');
    }
  };

  return (
    <div>
      <Navbar />
      <div className="auth-page">
        <div className="auth-card animate-fade-up">
          <div className="auth-header">
            <span className="badge badge-sage">
              <ShieldCheck size={13} /> Private on This Device
            </span>
            <h1>Create your account.</h1>
            <p>Your mood check-ins and chat history stay private inside your own browser.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {error && <div className="auth-error">{error}</div>}

            <div className="field">
              <label className="field-label" htmlFor="reg-name">
                Your Name
              </label>
              <input
                id="reg-name"
                type="text"
                className="input"
                placeholder="e.g., Priya Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="reg-email">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="reg-password">
                Password
              </label>
              <div className="password-wrap">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  style={{ paddingRight: 42 }}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="reg-confirm">
                Confirm Password
              </label>
              <input
                id="reg-confirm"
                type={showPassword ? 'text' : 'password'}
                className="input"
                placeholder="Re-enter your password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={isSyncing}>
              <UserPlus size={16} />
              {isSyncing ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="auth-divider">or preview right away</div>

          <button
            type="button"
            onClick={handleDemo}
            className="btn btn-secondary"
            style={{ width: '100%' }}
            disabled={isSyncing}
          >
            Explore Demo Notebook Instead
          </button>

          <div className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
