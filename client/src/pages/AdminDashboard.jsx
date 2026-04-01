import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = ({ user }) => {
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('bookings');
  const [loading, setLoading] = useState(true);
  const [expandedBookingId, setExpandedBookingId] = useState(null);
  const navigate = useNavigate();

  const toggleExpand = (id) => {
    setExpandedBookingId(prev => prev === id ? null : id);
  };

  useEffect(() => {
    // Basic protection to only allow admin
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }

    const fetchData = async () => {
      try {
        const bookingsRes = await fetch('http://localhost:5000/api/admin/bookings');
        const bookingsData = await bookingsRes.json();
        
        const usersRes = await fetch('http://localhost:5000/api/admin/users');
        const usersData = await usersRes.json();

        setBookings(bookingsData);
        setUsers(usersData);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    
    fetchData();
  }, [user, navigate]);

  const updateBookingStatus = async (id, newStatus) => {
    try {
      const response = await fetch(`http://localhost:5000/api/admin/bookings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (!response.ok) throw new Error('Failed to update status');
      
      const updatedBooking = await response.json();
      setBookings(bookings.map(b => b.id === id ? { ...b, status: updatedBooking.status } : b));
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="page-container container"><p>Loading Admin Portal...</p></div>;

  return (
    <main className="page-container" style={{backgroundColor: '#f1f5f9', minHeight: '100vh'}}>
      <div className="container">
        <header className="dashboard-header">
          <h1>Admin Control Panel</h1>
          <p>System Management and Overview</p>
        </header>

        <div style={{display:'flex', gap:'20px', marginBottom:'30px'}}>
          <button 
            className={activeTab === 'bookings' ? 'btn-primary' : 'btn-outline'}
            onClick={() => setActiveTab('bookings')}
          >
            All Bookings ({bookings.length})
          </button>
          <button 
            className={activeTab === 'users' ? 'btn-primary' : 'btn-outline'}
            onClick={() => setActiveTab('users')}
          >
            Registered Users ({users.length})
          </button>
        </div>

        {activeTab === 'bookings' && (
          <section className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Guest</th>
                  <th>Resort</th>
                  <th>Dates</th>
                  <th>Total/Pay</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(b => (
                  <React.Fragment key={b.id}>
                  <tr>
                    <td>#{b.id}</td>
                    <td>
                      <strong>{b.user?.name || 'Unknown'}</strong><br/>
                      <small style={{color:'#666'}}>{b.user?.email || 'N/A'}</small>
                    </td>
                    <td>{b.resort?.title}<br/><small style={{color:'#666', textTransform:'capitalize'}}>{b.roomType} x {b.guests}</small></td>
                    <td>
                      {new Date(b.checkIn).toLocaleDateString()} to<br/>
                      {new Date(b.checkOut).toLocaleDateString()}
                    </td>
                    <td>
                      ₹{(b.totalCost || 0).toLocaleString('en-IN')}<br/>
                      <span style={{color: b.paymentStatus === 'Paid' ? '#166534' : 'inherit', fontSize:'0.85rem'}}>({b.paymentStatus || 'Pending'})</span>
                    </td>
                    <td>
                      <span className={`status-badge ${b.status.toLowerCase()}`}>{b.status}</span>
                    </td>
                    <td>
                      <div className="admin-actions">
                         <button className="btn-outline" onClick={() => toggleExpand(b.id)} style={{padding: '6px', fontSize: '12px', marginRight: '5px'}}>
                           {expandedBookingId === b.id ? 'Hide Guests' : 'View Guests'}
                         </button>
                         {b.status !== 'Confirmed' && (
                           <button className="btn-secondary" onClick={() => updateBookingStatus(b.id, 'Confirmed')}>Confirm</button>
                         )}
                         {b.status !== 'Cancelled' && (
                           <button className="btn-danger btn-outline" onClick={() => updateBookingStatus(b.id, 'Cancelled')}>Cancel</button>
                         )}
                      </div>
                    </td>
                  </tr>
                  {expandedBookingId === b.id && b.guestDetails && b.guestDetails.length > 0 && (
                    <tr style={{backgroundColor: '#fafafa'}}>
                      <td colSpan="7">
                        <div style={{padding: '15px', borderLeft: '4px solid var(--primary-color)'}}>
                          <h4 style={{marginBottom: '10px'}}>Guest Details</h4>
                          <div style={{display: 'flex', gap: '15px', flexWrap: 'wrap'}}>
                            {b.guestDetails.map((g, i) => (
                              <div key={i} style={{background: '#fff', padding: '12px', borderRadius: '6px', border: '1px solid #ddd', minWidth: '180px'}}>
                                <strong style={{color: 'var(--primary-color)'}}>Guest {i+1}</strong>
                                <div style={{fontSize: '0.9rem', marginTop: '5px'}}>
                                  <p><strong>Name:</strong> {g.name}</p>
                                  <p><strong>Age:</strong> {g.age}</p>
                                  <p><strong>Gender:</strong> {g.gender || 'N/A'}</p>
                                  <p><strong>ID:</strong> {g.idProof || 'N/A'}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                  </React.Fragment>
                ))}
                {bookings.length === 0 && <tr><td colSpan="7" style={{textAlign:'center'}}>No bookings found.</td></tr>}
              </tbody>
            </table>
          </section>
        )}

        {activeTab === 'users' && (
          <section className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>#{u.id}</td>
                    <td><strong>{u.name}</strong></td>
                    <td>{u.email}</td>
                    <td>
                      <span className="info-chip" style={{textTransform:'capitalize'}}>{u.role || 'User'}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

      </div>
    </main>
  );
};

export default AdminDashboard;
