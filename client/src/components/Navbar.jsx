import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = ({ user, setUser, theme, setTheme }) => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    setUser(null);
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          Serenity<span>India</span>.
        </Link>
        <nav className={`nav-menu ${isOpen ? 'active' : ''}`}>
          <Link to="/" className="nav-link" onClick={() => setIsOpen(false)}>Home</Link>
          <Link to="/destinations" className="nav-link" onClick={() => setIsOpen(false)}>Destinations</Link>
          <Link to="/booking" className="nav-link" onClick={() => setIsOpen(false)}>Booking</Link>
          <Link to="/food" className="nav-link" onClick={() => setIsOpen(false)}>Dining</Link>
          <Link to="/events" className="nav-link" onClick={() => setIsOpen(false)}>Events</Link>
          <Link to="/location" className="nav-link" onClick={() => setIsOpen(false)}>Location</Link>
          <Link to="/dashboards" className="nav-link" onClick={() => setIsOpen(false)}>Dashboards</Link>
          {user && <Link to="/profile" className="nav-link" onClick={() => setIsOpen(false)}>Profile</Link>}
          <Link to="/settings" className="nav-link" onClick={() => setIsOpen(false)}>Settings</Link>
          {user ? (
            <>
              <button className="btn-logout" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <Link to="/login" className="btn-primary login-btn" onClick={() => setIsOpen(false)}>Login</Link>
          )}

          <div className="theme-selector" style={{display: 'flex', gap: '5px', alignItems: 'center', marginLeft: '10px', background: 'rgba(0,0,0,0.05)', padding: '4px', borderRadius: '20px'}}>
             <button onClick={() => setTheme('light')} className={`theme-btn ${theme==='light'?'active':''}`} title="Light Theme" style={{background: theme==='light'?'var(--white)':'transparent', border: 'none', borderRadius: '50%', padding: '6px', cursor: 'pointer', boxShadow: theme==='light'?'0 2px 5px rgba(0,0,0,0.1)':'none'}}>☀️</button>
             <button onClick={() => setTheme('dark')} className={`theme-btn ${theme==='dark'?'active':''}`} title="Dark Theme" style={{background: theme==='dark'?'var(--primary-color)':'transparent', border: 'none', borderRadius: '50%', padding: '6px', cursor: 'pointer', boxShadow: theme==='dark'?'0 2px 5px rgba(0,0,0,0.3)':'none'}}>🌙</button>
             <button onClick={() => setTheme('system')} className={`theme-btn ${theme==='system'?'active':''}`} title="System Default" style={{background: theme==='system'?'var(--accent-color)':'transparent', border: 'none', borderRadius: '50%', padding: '6px', cursor: 'pointer', boxShadow: theme==='system'?'0 2px 5px rgba(0,0,0,0.2)':'none'}}>💻</button>
          </div>
        </nav>
        <div className="hamburger" onClick={() => setIsOpen(!isOpen)}>
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
