import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LifeBuoy } from 'lucide-react';
import BrandLogo from './BrandLogo';
import ThemeToggle from './ThemeToggle';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, loginDemo } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const handleDemo = () => {
    loginDemo();
    setMenuOpen(false);
    navigate('/dashboard');
  };

  return (
    <header className="public-nav">
      <div className="container public-nav-inner">
        <Link to="/" onClick={() => setMenuOpen(false)}>
          <BrandLogo />
        </Link>

        <nav className="public-nav-links" aria-label="Main navigation">
          <a href="/#features" className="nav-link">
            Features
          </a>
          <a href="/#privacy" className="nav-link">
            Privacy
          </a>
          <a href="/#how-it-works" className="nav-link">
            How It Works
          </a>
          <Link
            to="/support"
            className={`nav-link nav-link-crisis ${location.pathname === '/support' ? 'active' : ''}`}
          >
            Crisis &amp; Help
          </Link>
        </nav>

        <div className="public-nav-actions">
          <ThemeToggle />
          {user ? (
            <Link to="/dashboard" className="btn btn-primary btn-sm">
              Open Dashboard
            </Link>
          ) : (
            <>
              <button type="button" onClick={handleDemo} className="btn btn-secondary btn-sm">
                Try Demo
              </button>
              <Link to="/login" className="btn btn-outline btn-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Start Free
              </Link>
            </>
          )}
        </div>

        <div className="public-mobile-right">
          <ThemeToggle />
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      <div className={`mobile-dropdown ${menuOpen ? 'open' : ''}`}>
        <a href="/#features" className="nav-link" onClick={() => setMenuOpen(false)}>
          Features
        </a>
        <a href="/#privacy" className="nav-link" onClick={() => setMenuOpen(false)}>
          Privacy
        </a>
        <a href="/#how-it-works" className="nav-link" onClick={() => setMenuOpen(false)}>
          How It Works
        </a>
        <Link
          to="/support"
          className="nav-link nav-link-crisis"
          onClick={() => setMenuOpen(false)}
        >
          <LifeBuoy size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          Crisis &amp; Help
        </Link>
        {user ? (
          <Link to="/dashboard" className="btn btn-primary" onClick={() => setMenuOpen(false)}>
            Open Dashboard
          </Link>
        ) : (
          <>
            <button type="button" onClick={handleDemo} className="btn btn-secondary">
              Try Demo Account
            </button>
            <Link to="/login" className="btn btn-outline" onClick={() => setMenuOpen(false)}>
              Sign In
            </Link>
            <Link to="/register" className="btn btn-primary" onClick={() => setMenuOpen(false)}>
              Create Local Account
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
