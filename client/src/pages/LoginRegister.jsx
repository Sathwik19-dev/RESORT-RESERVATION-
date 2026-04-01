import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const LoginRegister = ({ setUser }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const [showOtp, setShowOtp] = useState(false);
  const [otpInput, setOtpInput] = useState('');

  const performFetch = async () => {
    setError(null);
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    try {
      const response = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Something went wrong');
      
      setUser(data);
      const userEmail = data.email.toLowerCase();
      if (userEmail.endsWith('.worker@gmail.com') || data.role === 'worker') navigate('/dashboards/worker');
      else if (userEmail.endsWith('.owner@gmail.com') || data.role === 'owner') navigate('/dashboards/owner');
      else if (userEmail.endsWith('.manager@gmail.com') || data.role === 'manager') navigate('/dashboards/manager');
      else navigate('/dashboards/guest');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLogin) {
      setShowOtp(true);
      return;
    }
    performFetch();
  };

  const handleOtpVerify = (e) => {
    e.preventDefault();
    if (otpInput === '1234') {
      performFetch();
    } else {
      setError('Invalid OTP code. Please use 1234 for testing.');
    }
  };

  if (showOtp) {
    return (
      <main className="auth-page">
        <div className="auth-container">
          <div className="auth-box">
            <h2>Verify Email</h2>
            <p>Please enter the OTP sent to {formData.email}</p>
            {error && <div className="error-alert">{error}</div>}
            
            <form onSubmit={handleOtpVerify} className="auth-form">
              <div className="form-group">
                <label>OTP Code</label>
                <input 
                  type="text" 
                  value={otpInput} 
                  onChange={(e) => setOtpInput(e.target.value)} 
                  required 
                  placeholder="1234"
                  maxLength="4"
                  style={{textAlign: 'center', letterSpacing: '5px', fontSize:'1.5rem'}}
                />
              </div>
              <button type="submit" className="btn-primary btn-block submit-btn" style={{marginTop:'15px'}}>Verify & Register</button>
              <button type="button" className="btn-outline btn-block" style={{marginTop:'10px'}} onClick={() => setShowOtp(false)}>Cancel</button>
            </form>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-page">
      <div className="auth-container">
        <div className="auth-box">
          <h2>{isLogin ? 'Welcome Back' : 'Create an Account'}</h2>
          <p>{isLogin ? 'Sign in to manage your bookings.' : 'Join Serenity resorts today.'}</p>
          
          {error && <div className="error-alert">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            {!isLogin && (
              <div className="form-group">
                <label>Full Name</label>
                <input 
                  type="text" 
                  name="name" 
                  value={formData.name} 
                  onChange={handleChange} 
                  required={!isLogin} 
                  placeholder="Amit Sharma"
                />
              </div>
            )}
            <div className="form-group">
              <label>Email Address</label>
              <input 
                type="email" 
                name="email" 
                value={formData.email} 
                onChange={handleChange} 
                required 
                placeholder="you@example.com"
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input 
                type="password" 
                name="password" 
                value={formData.password} 
                onChange={handleChange} 
                required 
                placeholder="••••••••"
                minLength="6"
              />
            </div>
            
            <button type="submit" className="btn-primary btn-block submit-btn">
              {isLogin ? 'Login' : 'Continue to Verification'}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button 
                className="text-link" 
                onClick={() => { setIsLogin(!isLogin); setError(null); }}
                type="button"
              >
                {isLogin ? 'Sign up here' : 'Login here'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default LoginRegister;
