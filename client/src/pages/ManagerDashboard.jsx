import React, { useState, useEffect } from 'react';

const ManagerDashboard = () => {
    const [activeTab, setActiveTab] = useState('Bookings');
    const [bookings, setBookings] = useState([]);
    
    useEffect(() => {
        fetch('http://localhost:5000/api/admin/bookings')
            .then(res => res.json())
            .then(data => setBookings(data));
    }, []);

    const renderContent = () => {
        if (activeTab === 'Staff Tasks') {
            return (
                <div>
                    <h2 className="gold-accent">Staff Tasks Management</h2>
                    <p style={{marginTop:'20px', color: 'var(--text-muted)'}}>Manage and assign tasks to resort workers from here.</p>
                    <div className="action-panel" style={{marginTop:'20px'}}>
                        <h4>Pending Assignments: 3</h4>
                        <button className="btn-outline" style={{marginTop:'10px'}}>Assign New Task</button>
                    </div>
                </div>
            )
        }
        if (activeTab === 'Room Availability') {
            return (
                <div>
                    <h2 className="gold-accent">Room Availability Status</h2>
                    <div className="stats-grid" style={{marginTop:'20px'}}>
                        <div className="stat-card">
                            <h4>Total Rooms</h4>
                            <p className="gold-text">120</p>
                        </div>
                        <div className="stat-card">
                            <h4>Occupied</h4>
                            <p>84</p>
                        </div>
                        <div className="stat-card">
                            <h4>Maintenance</h4>
                            <p>3</p>
                        </div>
                    </div>
                </div>
            )
        }
        return (
            <>
                <h2 className="gold-accent">Live Bookings</h2>
                <div className="table-responsive">
                    <table className="dashboard-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Guest</th>
                                <th>Resort</th>
                                <th>Check-In</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.map(b => (
                                <tr key={b.id}>
                                    <td>#{b.id.toString().slice(-4)}</td>
                                    <td>{b.user ? b.user.name : "Guest"}</td>
                                    <td>{b.resort ? b.resort.title : "-"}</td>
                                    <td>{b.checkIn}</td>
                                    <td><span className={`status ${b.status}`}>{b.status}</span></td>
                                </tr>
                            ))}
                            {bookings.length === 0 && (
                                <tr><td colSpan="5">No active bookings found.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </>
        )
    };

    return (
        <div className="dashboard-layout container section">
            <aside className="dashboard-sidebar">
                <h3>Manager Panel</h3>
                <ul>
                    <li className={activeTab === 'Bookings' ? 'active' : ''} onClick={() => setActiveTab('Bookings')} style={{cursor:'pointer'}}>Bookings</li>
                    <li className={activeTab === 'Staff Tasks' ? 'active' : ''} onClick={() => setActiveTab('Staff Tasks')} style={{cursor:'pointer'}}>Staff Tasks</li>
                    <li className={activeTab === 'Room Availability' ? 'active' : ''} onClick={() => setActiveTab('Room Availability')} style={{cursor:'pointer'}}>Room Availability</li>
                </ul>
            </aside>
            <main className="dashboard-main">
                {renderContent()}
            </main>
        </div>
    );
};
export default ManagerDashboard;
