import React from 'react';
import { useNavigate } from 'react-router-dom';

const Location = ({ user }) => {
  const navigate = useNavigate();

  const handleRequestPickup = async () => {
    if (!user) {
      alert('Please log in to request an airport pickup.');
      navigate('/login');
      return;
    }
    
    try {
      const res = await fetch('http://localhost:5000/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'Airport Pickup', description: `VIP Airport Shuttle requested by ${user.name} (${user.email}).`, assignedTo: 'worker' })
      });
      if (res.ok) {
        alert('Pickup requested successfully! Our concierge will contact you shortly.');
      } else {
        alert('Failed to request pickup. Please try again.');
      }
    } catch (err) {
      console.error(err);
      alert('Error requesting pickup.');
    }
  };

  return (
    <div className="page-container container section">
      <h1 className="page-title">Location & Transport</h1>
      <p className="page-subtitle">Find your way to Serenity Resorts with ease.</p>

      <div className="location-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
        gap: '40px',
        marginTop: '40px'
      }}>
        <div className="map-container" style={{ borderRadius: 'var(--border-radius-lg)', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
          <iframe 
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15545.912752187056!2d73.7431326!3d15.5397441!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bbfc108f9fddbbb%3A0xe9f00037a8bd9cfb!2sVagator%2C%20Goa!5e0!3m2!1sen!2sin!4v1711910765972!5m2!1sen!2sin" 
            width="100%" 
            height="450" 
            style={{ border: 0 }} 
            allowFullScreen="" 
            loading="lazy" 
            referrerPolicy="no-referrer-when-downgrade"
            title="Resort Location Map"
          ></iframe>
        </div>

        <div className="transport-info" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h2 className="gold-accent">Transport Options</h2>
          <div className="transport-card" style={{ padding: '20px', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '10px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--primary-color)' }}>✈️ Airport Shuttle</h3>
            <p style={{ marginTop: '10px', color: 'var(--text-muted)' }}>We offer 24/7 complimentary airport transfers for VIP members. Standard fee: ₹1,500.</p>
            <button className="btn-outline" style={{ marginTop: '15px' }} onClick={handleRequestPickup}>Request Pickup</button>
          </div>
          <div className="transport-card" style={{ padding: '20px', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '10px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--primary-color)' }}>🚖 Local Cabs</h3>
            <p style={{ marginTop: '10px', color: 'var(--text-muted)' }}>Our concierge can arrange trusted local taxis for sightseeing around the city.</p>
          </div>
          <div className="transport-card" style={{ padding: '20px', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '10px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--primary-color)' }}>🚃 Railway Station</h3>
            <p style={{ marginTop: '10px', color: 'var(--text-muted)' }}>Located just 12 km from the Central Railway Station. Pre-paid taxis are advised.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Location;
