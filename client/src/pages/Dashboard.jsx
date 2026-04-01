import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Dashboard = ({ user }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    fetch(`http://localhost:5000/api/bookings/${user.id}`)
      .then(res => res.json())
      .then(data => {
        setBookings(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [user, navigate]);

  const handleCancelBooking = async (bookingId) => {
    const confirmDelete = window.confirm("Are you sure you want to cancel this booking?");
    if (!confirmDelete) return;

    try {
      const response = await fetch(`http://localhost:5000/api/bookings/${bookingId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to cancel');
      
      setBookings(bookings.filter(b => b.id !== bookingId));
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="loading">Loading Dashboard...</div>;

  return (
    <main className="dashboard-page page-container">
      <div className="container">
        <header className="dashboard-header">
          <h1>Welcome, {user?.name}</h1>
          <p>Manage your upcoming reservations securely.</p>
        </header>

        <section className="dashboard-content">
          <h2>Your Bookings</h2>
          {bookings.length > 0 ? (
            <div className="bookings-list">
              {bookings.map(booking => (
                <div key={booking.id} className="booking-card">
                  <div className="booking-details">
                    <h3>{booking.resort.title}</h3>
                    <p className="booking-location">📍 {booking.resort.location}</p>
                    <div className="booking-meta">
                      <span className="info-chip">Check-in: {new Date(booking.checkIn).toLocaleDateString()}</span>
                      <span className="info-chip">Check-out: {new Date(booking.checkOut).toLocaleDateString()}</span>
                      <span className="info-chip">Guests: {booking.guests}</span>
                      <span className={`status-badge ${booking.status.toLowerCase()}`}>{booking.status}</span>
                    </div>
                  </div>
                  <div className="booking-actions">
                    <button 
                      className="btn-danger btn-outline" 
                      onClick={() => handleCancelBooking(booking.id)}
                    >
                      Cancel Reservation
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>You have no active bookings.</p>
              <button className="btn-primary" onClick={() => navigate('/destinations')}>Explore Destinations</button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default Dashboard;
