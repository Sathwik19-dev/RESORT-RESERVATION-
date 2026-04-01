import React from 'react';
import { Link } from 'react-router-dom';

const DashboardHub = () => {
  const roles = [
    { name: 'Guest', path: '/dashboards/guest', desc: 'Manage your stay, loyalty, and requests.', icon: '🏨' },
    { name: 'Worker', path: '/dashboards/worker', desc: 'View and update assigned tasks.', icon: '🛠️' },
    { name: 'Manager', path: '/dashboards/manager', desc: 'Oversee bookings and staff workflow.', icon: '👔' },
    { name: 'Hotel Owner', path: '/dashboards/owner', desc: 'High-level analytics and revenue.', icon: '👑' }
  ];

  return (
    <div className="dashboard-hub section">
      <div className="container">
        <h2 className="text-center gold-accent" style={{ marginBottom: '2rem' }}>Select Dashboard Portal</h2>
        <div className="hub-grid">
          {roles.map((r, i) => (
            <Link to={r.path} key={i} className="hub-card">
              <div className="hub-icon">{r.icon}</div>
              <h3>{r.name}</h3>
              <p>{r.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
export default DashboardHub;
