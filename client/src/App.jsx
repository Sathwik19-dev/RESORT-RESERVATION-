import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Destinations from './pages/Destinations';
import Booking from './pages/Booking';
import Dashboard from './pages/Dashboard';
import LoginRegister from './pages/LoginRegister';
import AdminDashboard from './pages/AdminDashboard';
import Receipt from './pages/Receipt';

import Chatbox from './components/Chatbox';
import DashboardHub from './pages/DashboardHub';
import GuestDashboard from './pages/GuestDashboard';
import WorkerDashboard from './pages/WorkerDashboard';
import ManagerDashboard from './pages/ManagerDashboard';
import OwnerDashboard from './pages/OwnerDashboard';
import Food from './pages/Food';
import Events from './pages/Events';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Location from './pages/Location';

import './index.css';

function App() {
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'system');

  useEffect(() => {
    localStorage.setItem('theme', theme);
    
    const applyTheme = (currentTheme) => {
      document.body.classList.remove('dark-mode');
      document.body.removeAttribute('data-theme');
      
      let effectiveTheme = currentTheme;
      if (currentTheme === 'system') {
        effectiveTheme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }

      if (effectiveTheme === 'dark') {
        document.body.classList.add('dark-mode');
      } else if (effectiveTheme !== 'light') {
        document.body.setAttribute('data-theme', effectiveTheme);
      }
    };

    applyTheme(theme);

    // Add listener for live system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (theme === 'system') applyTheme('system');
    };
    
    if(mediaQuery.addEventListener) {
       mediaQuery.addEventListener('change', handleChange);
       return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [theme]);

  // Pass setTheme directly instead of toggleTheme
  // so Navbar can have a full toggle bar hook

  return (
    <Router>
      <div className="app-container">
        <Navbar user={user} setUser={setUser} theme={theme} setTheme={setTheme} />
        <div className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/destinations" element={<Destinations />} />
            <Route path="/booking" element={<Booking user={user} />} />
            <Route path="/dashboard" element={<Dashboard user={user} />} />
            <Route path="/admin" element={<AdminDashboard user={user} />} />
            <Route path="/receipt" element={<Receipt user={user} />} />
            <Route path="/login" element={<LoginRegister setUser={setUser} />} />

            <Route path="/dashboards" element={<DashboardHub />} />
            <Route path="/dashboards/guest" element={<GuestDashboard user={user} />} />
            <Route path="/dashboards/worker" element={<WorkerDashboard user={user} />} />
            <Route path="/dashboards/manager" element={<ManagerDashboard user={user} />} />
            <Route path="/dashboards/owner" element={<OwnerDashboard user={user} />} />
            <Route path="/food" element={<Food user={user} />} />
            <Route path="/events" element={<Events user={user} />} />
            <Route path="/profile" element={<Profile user={user} />} />
            <Route path="/settings" element={<Settings theme={theme} setTheme={setTheme} user={user} setUser={setUser} />} />
            <Route path="/location" element={<Location user={user} />} />
          </Routes>
        </div>
        <Chatbox />
        <Footer />
      </div>
    </Router>
  );
}

export default App;
