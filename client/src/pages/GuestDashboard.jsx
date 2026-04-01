import React, { useState, useEffect } from 'react';

const GuestDashboard = ({ user }) => {
    const [activeTab, setActiveTab] = useState('Overview');
    const [taskType, setTaskType] = useState('Room Service');
    const [desc, setDesc] = useState('');
    const [msg, setMsg] = useState('');
    const [eventBookings, setEventBookings] = useState([]);
    const [diningBookings, setDiningBookings] = useState([]);

    useEffect(() => {
        if (user) {
            fetch(`http://localhost:5000/api/events/book/${user.id}`)
                .then(res => res.json())
                .then(data => setEventBookings(data))
                .catch(console.error);

            fetch(`http://localhost:5000/api/dining/book/${user.id}`)
                .then(res => res.json())
                .then(data => setDiningBookings(data))
                .catch(console.error);
        }
    }, [user]);

    const handleRequest = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:5000/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: taskType, description: desc, assignedTo: 'worker' })
            });
            if(res.ok) {
                setMsg('Request submitted successfully!');
                setDesc('');
                setTimeout(()=>setMsg(''), 3000);
            }
        } catch(err) {
            setMsg('Failed to submit request.');
        }
    };

    const renderContent = () => {
        if (activeTab === 'My Bookings') {
            return (
                <div>
                    <h2 className="gold-accent">My Bookings</h2>
                    <p style={{marginTop:'20px', color: 'var(--text-muted)'}}>Past and upcoming bookings will appear here.</p>
                    <div className="action-panel" style={{marginTop:'20px'}}>
                        <h4>Goa Beach Paradise</h4>
                        <p>Room 214 - Check-out: Tomorrow</p>
                    </div>

                    <h3 className="gold-accent" style={{marginTop:'40px', fontSize: '1.2rem', marginBottom: '10px'}}>Dining Reservations</h3>
                    {diningBookings.length === 0 ? <p style={{color: 'var(--text-muted)'}}>No dining reservations.</p> : (
                        <div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
                            {diningBookings.map(b => (
                                <div key={b.id} className="action-panel" style={{borderLeft: '4px solid var(--primary-color)', padding: '10px 15px', margin: 0}}>
                                    <h4>{b.restaurantName}</h4>
                                    <p>Date: {b.date} at {b.time} | Guests: {b.guests}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    <h3 className="gold-accent" style={{marginTop:'30px', fontSize: '1.2rem', marginBottom: '10px'}}>Event Bookings</h3>
                    {eventBookings.length === 0 ? <p style={{color: 'var(--text-muted)'}}>No event bookings.</p> : (
                        <div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
                            {eventBookings.map(b => (
                                <div key={b.id} className="action-panel" style={{borderLeft: '4px solid var(--accent-color)', padding: '10px 15px', margin: 0}}>
                                    <h4>{b.eventName}</h4>
                                    <p>Timing: {b.timing}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            );
        }
        if (activeTab === 'Loyalty Program') {
            return (
                <div>
                    <h2 className="gold-accent">Loyalty Program</h2>
                    <div className="stats-grid" style={{marginTop:'20px'}}>
                        <div className="stat-card" style={{border:'2px solid var(--accent-color)'}}>
                            <h4>Current Tier</h4>
                            <p className="gold-text">Gold Member</p>
                        </div>
                        <div className="stat-card">
                            <h4>Points Balance</h4>
                            <p>1,250 ⭐️</p>
                        </div>
                    </div>
                </div>
            );
        }
        return (
            <>
                <h2 className="gold-accent">Welcome, Valued Guest</h2>
                <div className="stats-grid">
                    <div className="stat-card">
                        <h4>Loyalty Tier</h4>
                        <p className="gold-text">Gold Member</p>
                    </div>
                    <div className="stat-card">
                        <h4>Points Available</h4>
                        <p>1,250 ⭐️</p>
                    </div>
                    <div className="stat-card">
                        <h4>Active Booking</h4>
                        <p>Goa Beach Paradise (Room 214)</p>
                    </div>
                </div>

                <div className="action-panel">
                    <h3>Service Request</h3>
                    <form onSubmit={handleRequest} className="dashboard-form">
                        <select value={taskType} onChange={e => setTaskType(e.target.value)}>
                            <option>Room Service</option>
                            <option>Housekeeping</option>
                            <option>Spa Booking</option>
                            <option>Complaint</option>
                        </select>
                        <textarea placeholder="Details..." value={desc} onChange={e=>setDesc(e.target.value)} required />
                        <button type="submit" className="btn-primary">Submit Request</button>
                        {msg && <p className="success-msg" style={{marginTop:'10px', color:'var(--primary-color)'}}>{msg}</p>}
                    </form>
                </div>
            </>
        );
    };

    return (
        <div className="dashboard-layout container section">
            <aside className="dashboard-sidebar">
                <h3>Guest Menu</h3>
                <ul>
                    <li className={activeTab === 'Overview' ? 'active' : ''} onClick={() => setActiveTab('Overview')} style={{cursor:'pointer'}}>Overview</li>
                    <li className={activeTab === 'My Bookings' ? 'active' : ''} onClick={() => setActiveTab('My Bookings')} style={{cursor:'pointer'}}>My Bookings</li>
                    <li className={activeTab === 'Loyalty Program' ? 'active' : ''} onClick={() => setActiveTab('Loyalty Program')} style={{cursor:'pointer'}}>Loyalty Program</li>
                </ul>
            </aside>
            <main className="dashboard-main">
                {renderContent()}
            </main>
        </div>
    );
};
export default GuestDashboard;
