import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../index.css';

const Profile = ({ user }) => {
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        const fetchBookings = async () => {
            try {
                const response = await fetch(`http://localhost:5000/api/bookings/${user.id}`);
                const data = await response.json();
                setBookings(data);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching bookings:', error);
                setLoading(false);
            }
        };

        fetchBookings();
    }, [user, navigate]);

    if (!user) return null;

    return (
        <div className="page-container" style={{ maxWidth: '800px', margin: '0 auto', paddingTop: '100px', color: 'var(--text-color)' }}>
            <h1 className="page-title">Personal Profile</h1>
            
            <div className="profile-section" style={{ background: 'var(--card-bg)', padding: '30px', borderRadius: '12px', marginBottom: '40px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
                <h2>Account Details</h2>
                <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                        <p style={{ color: 'var(--text-grey)' }}>Full Name</p>
                        <p style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{user.name}</p>
                    </div>
                    <div>
                        <p style={{ color: 'var(--text-grey)' }}>Email Address</p>
                        <p style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{user.email}</p>
                    </div>
                    <div>
                        <p style={{ color: 'var(--text-grey)' }}>Phone Number</p>
                        <p style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>+91 98765 43210</p>
                    </div>
                    <div>
                        <p style={{ color: 'var(--text-grey)' }}>Role</p>
                        <p style={{ fontSize: '1.2rem', fontWeight: 'bold', textTransform: 'capitalize' }}>{user.role}</p>
                    </div>
                </div>
            </div>

            <div className="profile-bookings" style={{ background: 'var(--card-bg)', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
                <h2>Your Travel History</h2>
                {loading ? (
                    <p style={{ marginTop: '20px' }}>Loading your reservations...</p>
                ) : bookings.length > 0 ? (
                    <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {bookings.map(booking => (
                            <div key={booking.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '20px', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', background: 'var(--bg-color)' }}>
                                <div>
                                    <h3 style={{ color: 'var(--accent-color)', marginBottom: '10px' }}>{booking.resort?.title || 'Unknown Resort'}</h3>
                                    <p><strong>Check In:</strong> {booking.checkIn}</p>
                                    <p><strong>Check Out:</strong> {booking.checkOut}</p>
                                    <p><strong>Guests:</strong> {booking.guests}</p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <span style={{ 
                                        padding: '5px 12px', 
                                        borderRadius: '20px', 
                                        backgroundColor: booking.status === 'Confirmed' ? '#2ecc71' : '#f1c40f',
                                        color: '#fff',
                                        fontSize: '0.9rem',
                                        fontWeight: 'bold'
                                    }}>
                                        {booking.status}
                                    </span>
                                    <h2 style={{ marginTop: '15px' }}>₹ {booking.totalCost?.toLocaleString() || booking.resort?.price?.toLocaleString() || 'N/A'}</h2>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p style={{ marginTop: '20px', color: 'var(--text-grey)' }}>You have no reservations yet. Time to book a luxurious stay!</p>
                )}
            </div>
        </div>
    );
};

export default Profile;
