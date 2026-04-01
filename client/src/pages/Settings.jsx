import React, { useState } from 'react';
import '../index.css';

const Settings = ({ theme, setTheme, user, setUser }) => {
    const [notifications, setNotifications] = useState(true);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '+91 98765 43210'
    });
    const [isEditing, setIsEditing] = useState(false);
    const [showOtp, setShowOtp] = useState(false);
    const [otp, setOtp] = useState('');
    const [message, setMessage] = useState(null);

    const handleThemeChange = (newTheme) => {
        setTheme(newTheme);
    };

    const handleSaveProfile = (e) => {
        e.preventDefault();
        setShowOtp(true);
        setMessage({ type: 'success', text: 'Mock OTP sent to your email/phone! (Use 1234)' });
    };

    const verifyOtpAndSave = async () => {
        if (otp === '1234') {
            try {
                const res = await fetch(`http://localhost:5000/api/users/${user.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });
                if (res.ok) {
                    const updatedUser = await res.json();
                    setUser(updatedUser);
                    setIsEditing(false);
                    setShowOtp(false);
                    setOtp('');
                    setMessage({ type: 'success', text: 'Profile updated successfully!' });
                    setTimeout(() => setMessage(null), 3000);
                } else {
                    setMessage({ type: 'error', text: 'Failed to update profile.' });
                }
            } catch (err) {
                setMessage({ type: 'error', text: 'Server error editing profile.' });
            }
        } else {
            setMessage({ type: 'error', text: 'Invalid OTP. Please try again.' });
        }
    };

    return (
        <div className="page-container" style={{ maxWidth: '800px', margin: '0 auto', paddingTop: '100px', color: 'var(--text-color)' }}>
            <h1 className="page-title">Preferences</h1>
            
            {user && (
            <div className="settings-section" style={{ background: 'var(--card-bg)', padding: '30px', borderRadius: '12px', marginBottom: '40px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <h2>Personal Information</h2>
                    {!isEditing && <button className="btn-outline" onClick={() => setIsEditing(true)}>Edit Profile</button>}
                </div>
                {message && <div className={`message-alert ${message.type}`} style={{marginTop:'15px'}}>{message.text}</div>}
                <form onSubmit={handleSaveProfile} style={{ marginTop: '20px' }}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Full Name</label>
                            <input type="text" value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} disabled={!isEditing} />
                        </div>
                        <div className="form-group">
                            <label>Email Address</label>
                            <input type="email" value={formData.email} onChange={e=>setFormData({...formData, email: e.target.value})} disabled={!isEditing} />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Phone Number</label>
                        <input type="text" value={formData.phone} onChange={e=>setFormData({...formData, phone: e.target.value})} disabled={!isEditing} />
                    </div>
                    {isEditing && !showOtp && (
                        <div style={{display:'flex', gap:'10px'}}>
                            <button type="submit" className="btn-primary">Save Changes</button>
                            <button type="button" className="btn-outline" onClick={() => {setIsEditing(false); setMessage(null);}}>Cancel</button>
                        </div>
                    )}
                    {showOtp && (
                        <div style={{ background: 'rgba(0,0,0,0.05)', padding: '20px', borderRadius: '8px', marginTop: '15px' }}>
                            <label>Enter OTP (1234)</label>
                            <input type="text" value={otp} onChange={e=>setOtp(e.target.value)} maxLength="4" placeholder="••••" style={{width:'150px', letterSpacing:'5px', fontSize:'1.2rem', textAlign:'center', display:'block', marginBottom:'15px'}} />
                            <div style={{display:'flex', gap:'10px'}}>
                                <button type="button" className="btn-primary" onClick={verifyOtpAndSave}>Verify OTP</button>
                                <button type="button" className="btn-outline" onClick={() => {setShowOtp(false); setOtp('');setMessage(null);}}>Cancel</button>
                            </div>
                        </div>
                    )}
                </form>
            </div>
            )}
            <div className="settings-section" style={{ background: 'var(--card-bg)', padding: '30px', borderRadius: '12px', marginBottom: '40px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
                <h2>Appearance</h2>
                <p style={{ color: 'var(--text-grey)', margin: '10px 0 20px' }}>Customize the look and feel of your experience.</p>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '15px' }}>
                    
                    <button onClick={() => handleThemeChange('light')} style={{
                        padding: '15px', borderRadius: '8px', border: theme === 'light' ? '2px solid var(--accent-color)' : '1px solid #ddd',
                        background: '#ffffff', color: '#333', cursor: 'pointer', fontWeight: 'bold'
                    }}>
                        Light Mode
                    </button>
                    
                    <button onClick={() => handleThemeChange('dark')} style={{
                        padding: '15px', borderRadius: '8px', border: theme === 'dark' ? '2px solid var(--accent-color)' : '1px solid #444',
                        background: '#1a1a1a', color: '#fff', cursor: 'pointer', fontWeight: 'bold'
                    }}>
                        Dark Mode
                    </button>

                    <button onClick={() => handleThemeChange('gold')} style={{
                        padding: '15px', borderRadius: '8px', border: theme === 'gold' ? '2px solid var(--accent-color)' : '1px solid #332b00',
                        background: '#1b1811', color: '#d4af37', cursor: 'pointer', fontWeight: 'bold'
                    }}>
                        Royal Gold
                    </button>

                    <button onClick={() => handleThemeChange('blue')} style={{
                        padding: '15px', borderRadius: '8px', border: theme === 'blue' ? '2px solid var(--accent-color)' : '1px solid #001a33',
                        background: '#0b1d3a', color: '#66b3ff', cursor: 'pointer', fontWeight: 'bold'
                    }}>
                        Ocean Blue
                    </button>

                    <button onClick={() => handleThemeChange('green')} style={{
                        padding: '15px', borderRadius: '8px', border: theme === 'green' ? '2px solid var(--accent-color)' : '1px solid #00331a',
                        background: '#0d2b1f', color: '#2ecc71', cursor: 'pointer', fontWeight: 'bold'
                    }}>
                        Forest Green
                    </button>
                    
                </div>
            </div>

            <div className="settings-section" style={{ background: 'var(--card-bg)', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
                <h2>Notifications</h2>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
                    <div>
                        <h3 style={{ margin: 0 }}>Push Notifications</h3>
                        <p style={{ color: 'var(--text-grey)', margin: '5px 0 0' }}>Receive alerts about your bookings and special offers.</p>
                    </div>
                    <label className="switch" style={{ position: 'relative', display: 'inline-block', width: '60px', height: '34px' }}>
                        <input type="checkbox" checked={notifications} onChange={(e) => setNotifications(e.target.checked)} style={{ opacity: 0, width: 0, height: 0 }} />
                        <span style={{
                            position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0,
                            backgroundColor: notifications ? 'var(--accent-color)' : '#ccc',
                            transition: '.4s', borderRadius: '34px'
                        }}>
                            <span style={{
                                position: 'absolute', content: '""', height: '26px', width: '26px', left: '4px', bottom: '4px',
                                backgroundColor: 'white', transition: '.4s', borderRadius: '50%',
                                transform: notifications ? 'translateX(26px)' : 'none'
                            }}></span>
                        </span>
                    </label>
                </div>
            </div>
        </div>
    );
};

export default Settings;
