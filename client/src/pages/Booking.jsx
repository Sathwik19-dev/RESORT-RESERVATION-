import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const Booking = ({ user }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const preSelectedResortId = location.state?.resortId || '';
  
  const [resorts, setResorts] = useState([]);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    resortId: preSelectedResortId,
    checkIn: '',
    checkOut: '',
    roomType: 'standard',
    guests: 2,
    cardNumber: '',
    expiry: '',
    cvv: ''
  });
  const [guestDetails, setGuestDetails] = useState(
    Array(2).fill({ name: '', age: '', gender: '', idProof: '' })
  );
  const [message, setMessage] = useState(null);
  const [calculatedCost, setCalculatedCost] = useState(0);
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);

  const handleApplyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'SUMMER10') {
      setDiscount(0.10);
      setMessage({ type: 'success', text: 'Promo Code Applied! 10% Discount on Base Cost.' });
    } else {
      setDiscount(0);
      setMessage({ type: 'error', text: 'Invalid or expired Promo Code.' });
    }
  };

  useEffect(() => {
    setGuestDetails(prev => {
      const needed = Number(formData.guests) || 1;
      if (prev.length === needed) return prev;
      if (prev.length > needed) return prev.slice(0, needed);
      return [...prev, ...Array(needed - prev.length).fill({ name: '', age: '', gender: '', idProof: '' })];
    });
  }, [formData.guests]);

  const handleGuestChange = (index, field, value) => {
    const updated = [...guestDetails];
    updated[index] = { ...updated[index], [field]: value };
    setGuestDetails(updated);
  };

  useEffect(() => {
    fetch('http://localhost:5000/api/resorts')
      .then((res) => res.json())
      .then((data) => setResorts(data))
      .catch((err) => console.error(err));
  }, []);

  // Dynamic pricing calculation
  useEffect(() => {
    if (formData.resortId && formData.checkIn && formData.checkOut) {
      const selected = resorts.find(r => r.id === parseInt(formData.resortId));
      if (!selected) return;

      const inDate = new Date(formData.checkIn);
      const outDate = new Date(formData.checkOut);
      const diffTime = Math.abs(outDate - inDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays > 0) {
        let base = selected.price;
        let roomMultiplier = formData.roomType === 'villa' ? 2.5 : formData.roomType === 'deluxe' ? 1.5 : 1;
        let guestModifier = formData.guests > 2 ? (formData.guests - 2) * 500 : 0;
        
        let total = (base * roomMultiplier + guestModifier) * diffDays;
        
        if (selected.availableRooms !== undefined && selected.availableRooms < 3) {
            total = total * 1.2; // 20% surge pricing for low availability
        }
        
        setCalculatedCost(total);
      } else {
        setCalculatedCost(0);
      }
    }
  }, [formData.resortId, formData.checkIn, formData.checkOut, formData.roomType, formData.guests, resorts]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleProceedToPayment = (e) => {
    e.preventDefault();
    if (!user) {
      setMessage({ type: 'error', text: 'You must be logged in to book a resort.' });
      return;
    }

    const inDate = new Date(formData.checkIn);
    const outDate = new Date(formData.checkOut);
    if (outDate <= inDate) {
      setMessage({ type: 'error', text: 'Check-out date must be after check-in date.' });
      return;
    }
    
    setMessage(null);
    setStep(2);
  };

  const handleSubmitPayment = async (e) => {
    e.preventDefault();
    
    // Mock Payment Validation
    if(formData.cardNumber.length < 16) {
      setMessage({ type: 'error', text: 'Invalid card number.' });
      return;
    }

    setMessage({ type: 'success', text: 'Processing payment...' });

    const payload = {
      userId: user.id,
      resortId: parseInt(formData.resortId),
      checkIn: formData.checkIn,
      checkOut: formData.checkOut,
      roomType: formData.roomType,
      guests: Number(formData.guests),
      guestDetails,
      status: 'Confirmed',
      totalCost: discount > 0 ? calculatedCost * (1 - discount) : calculatedCost,
      paymentStatus: 'Paid'
    };

    try {
      // Simulate network delay for payment
      await new Promise(resolve => setTimeout(resolve, 1500));

      const response = await fetch('http://localhost:5000/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) throw new Error('Failed to book. Please try again.');
      
      const newBooking = await response.json();
      
      setMessage({ type: 'success', text: 'Payment Successful! Generating receipt...' });
      
      setTimeout(() => {
         navigate('/receipt', { state: { booking: newBooking } });
      }, 1500);

    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  return (
    <main className="booking-page page-container">
      <div className="container booking-layout">
        <div className="booking-info">
          <h1>Plan Your Royal Getaway</h1>
          <p>Reserve your premium experience with Serenity Resorts today. Select your dates and let us take care of the rest.</p>
          <div className="booking-perks">
            <div className="perk">✔ Free Cancellation up to 48 hours</div>
            <div className="perk">✔ Complimentary Breakfast</div>
            <div className="perk">✔ Secure Payment processing</div>
          </div>
        </div>

        <div className="booking-form-wrapper">
          {message && (
            <div className={`message-alert ${message.type}`}>
              {message.text}
              {message.type === 'error' && !user && (
                <button onClick={() => navigate('/login')} className="text-link ml-10">Login Now</button>
              )}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleProceedToPayment} className="booking-form">
              <h3>Reservation Details</h3>
              <div className="form-group" style={{marginTop:'20px'}}>
                <label>Select Resort</label>
                <select 
                  name="resortId" 
                  value={formData.resortId} 
                  onChange={handleChange} 
                  required
                >
                  <option value="" disabled>-- Choose a Destination --</option>
                  {resorts.map(resort => (
                    <option key={resort.id} value={resort.id}>
                      {resort.title} - {resort.location} {resort.availableRooms !== undefined ? `(${resort.availableRooms} rooms left)` : ''}
                    </option>
                  ))}
                </select>
                {formData.resortId && resorts.find(r => r.id === parseInt(formData.resortId))?.availableRooms < 3 && (
                   <p style={{color: '#e74c3c', marginTop: '5px', fontSize: '0.85rem', fontWeight: 'bold'}}>
                     🔥 High demand! Only {resorts.find(r => r.id === parseInt(formData.resortId)).availableRooms} rooms left. A 20% surge pricing is applied.
                   </p>
                )}
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Check-in Date</label>
                  <input 
                    type="date" 
                    name="checkIn" 
                    value={formData.checkIn} 
                    onChange={handleChange} 
                    required 
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="form-group">
                  <label>Check-out Date</label>
                  <input 
                    type="date" 
                    name="checkOut" 
                    value={formData.checkOut} 
                    onChange={handleChange} 
                    required 
                    min={formData.checkIn || new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Room Category</label>
                  <select name="roomType" value={formData.roomType} onChange={handleChange} required>
                    <option value="standard">Standard Room</option>
                    <option value="deluxe">Luxury Suite</option>
                    <option value="villa">Private Villa</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Guests</label>
                  <input 
                    type="number" 
                    name="guests" 
                    min="1" 
                    max="10" 
                    value={formData.guests} 
                    onChange={handleChange} 
                    required 
                  />
                </div>
              </div>

              {/* Guest Details Collection */}
              <div className="guest-details-section" style={{marginTop: '30px', marginBottom: '30px'}}>
                <h4 style={{marginBottom: '15px'}}>Guest Information</h4>
                {guestDetails.map((guest, index) => (
                  <div key={index} className="guest-card" style={{padding: '15px', border: '1px solid #eee', borderRadius: '8px', marginBottom: '15px'}}>
                    <p style={{fontWeight: 600, marginBottom: '10px', color: 'var(--primary-color)'}}>Guest {index + 1}</p>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Name</label>
                        <input
                          type="text"
                          required
                          value={guest.name}
                          onChange={(e) => handleGuestChange(index, 'name', e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label>Age</label>
                        <input
                          type="number"
                          required
                          min="1"
                          value={guest.age}
                          onChange={(e) => handleGuestChange(index, 'age', e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Gender (Optional)</label>
                        <select
                          value={guest.gender}
                          onChange={(e) => handleGuestChange(index, 'gender', e.target.value)}
                        >
                          <option value="">Select Gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>ID Proof (Optional)</label>
                        <input
                          type="text"
                          placeholder="Aadhar / Passport"
                          value={guest.idProof}
                          onChange={(e) => handleGuestChange(index, 'idProof', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {calculatedCost > 0 && (
                <div className="payment-summary">
                  <span>Total Cost:</span>
                  <span>₹{calculatedCost.toLocaleString('en-IN')}</span>
                </div>
              )}

              <button type="submit" className="btn-primary btn-block submit-btn" disabled={!user || calculatedCost === 0}>
                Wait, calculate & continue
              </button>
              {!user && <p className="help-text" style={{marginTop:'10px'}}>Please log in to confirm booking.</p>}
            </form>
          ) : (
            <form onSubmit={handleSubmitPayment} className="booking-form">
               <h3>Secure Payment</h3>
               
               <div className="form-group" style={{marginBottom: '20px'}}>
                 <label>Promo Code</label>
                 <div style={{display: 'flex', gap: '10px'}}>
                   <input type="text" value={promoCode} onChange={e => setPromoCode(e.target.value)} placeholder="e.g. SUMMER10" style={{flex: 1}}/>
                   <button type="button" className="btn-outline" onClick={handleApplyPromo} style={{padding: '0 20px'}}>Apply</button>
                 </div>
               </div>

               <div className="mock-payment-section">
                  {discount > 0 && <p style={{color: 'var(--accent-color)', marginBottom: '5px', fontWeight:'bold'}}>✓ {discount * 100}% Discount Applied</p>}
                  <p style={{textDecoration: discount > 0 ? 'line-through' : 'none', color: discount > 0 ? '#999' : 'var(--text-color)'}}>
                     Original Cost: ₹{calculatedCost.toLocaleString('en-IN')}
                  </p>
                  <p style={{fontSize: '1.2rem', color: 'var(--primary-color)', marginTop: '5px'}}>
                     <strong>Final Due:</strong> ₹{(discount > 0 ? calculatedCost * (1 - discount) : calculatedCost).toLocaleString('en-IN')}
                  </p>
                  <p style={{fontSize:'0.9rem', color:'#666', marginTop:'15px'}}>Enter your card details safely below.</p>
               </div>
               
               <div className="form-group">
                  <label>Card Number</label>
                  <input 
                    type="text" 
                    name="cardNumber" 
                    placeholder="1234 5678 9101 1121" 
                    value={formData.cardNumber} 
                    onChange={handleChange} 
                    required 
                    maxLength="16"
                  />
               </div>
               <div className="form-row">
                  <div className="form-group">
                    <label>Expiry Date</label>
                    <input 
                      type="text" 
                      name="expiry" 
                      placeholder="MM/YY" 
                      value={formData.expiry} 
                      onChange={handleChange} 
                      required 
                      maxLength="5"
                    />
                  </div>
                  <div className="form-group">
                    <label>CVV</label>
                    <input 
                      type="password" 
                      name="cvv" 
                      placeholder="123" 
                      value={formData.cvv} 
                      onChange={handleChange} 
                      required 
                      maxLength="3"
                    />
                  </div>
               </div>

               <div style={{display:'flex', gap:'10px', marginTop:'20px'}}>
                 <button type="button" className="btn-outline btn-block" onClick={() => setStep(1)}>
                   Back
                 </button>
                 <button type="submit" className="btn-primary btn-block">
                   Pay & Confirm
                 </button>
               </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
};

export default Booking;
