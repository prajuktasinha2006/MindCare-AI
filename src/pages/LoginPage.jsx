import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, LogIn } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useApp } from '../context/AppContext';
import '../styles/auth.css';

export default function LoginPage() {
  const { login, loginDemo, isSyncing } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }
    const res = await login({ email, password });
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
      setError(res?.error || 'Could not sign into demo workspace.');
    }
  };

  return (
    <div>
      <Navbar />
      <div className="auth-page">
        <div className="auth-card animate-fade-up">
          <div className="auth-header">
            <span className="badge badge-sage">
              <Lock size={13} /> Local Sign-In
            </span>
            <h1>Welcome back.</h1>
            <p>Sign in to open your private mood logs, wellness ideas, and demo support chat.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {error && <div className="auth-error">{error}</div>}

            <div className="field">
              <label className="field-label" htmlFor="login-email">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="login-password">
                Password
              </label>
              <div className="password-wrap">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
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

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={isSyncing}>
              <LogIn size={16} />
              {isSyncing ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-divider">or open without signing up</div>

          <button
            type="button"
            onClick={handleDemo}
            className="btn btn-secondary"
            style={{ width: '100%' }}
            disabled={isSyncing}
          >
            Try Demo Notebook (demo@mindcare.ai)
          </button>

          <p
            style={{
              marginTop: 14,
              fontSize: '0.8rem',
              color: 'var(--ink-muted)',
            }}
          >
            Your entries and account details stay saved only in this browser.
          </p>

          <div className="auth-footer">
            New here? <Link to="/register">Create a local account</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
