import React from 'react';
import { useNavigate } from 'react-router-dom';

const ResortCard = ({ resort }) => {
  const navigate = useNavigate();

  const handleBookNow = () => {
    navigate('/booking', { state: { resortId: resort.id } });
  };

  return (
    <article className="resort-card">
      <div className="card-image-wrap">
        <img src={resort.image} alt={resort.title} />
        {resort.badge && <span className="badge">{resort.badge}</span>}
      </div>
      <div className="card-content">
        <h3>{resort.title}</h3>
        <p className="location">📍 {resort.location}</p>
        <p className="available-rooms" style={{ fontSize: '0.9rem', color: resort.availableRooms < 3 ? '#e74c3c' : 'var(--accent-color)', fontWeight: 'bold' }}>
          {resort.availableRooms !== undefined ? `${resort.availableRooms} rooms left` : 'Checking availability...'}
        </p>
        <p className="description">{resort.description}</p>
        <div className="card-footer">
          <span className="price">₹{resort.price.toLocaleString('en-IN')} <span className="per-night">/ night</span></span>
          <button className="btn-outline" onClick={handleBookNow}>Book Now</button>
        </div>
      </div>
    </article>
  );
};

export default ResortCard;
