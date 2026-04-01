import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const Receipt = ({ user }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const bookingData = location.state?.booking;
  const [resort, setResort] = useState(null);

  useEffect(() => {
    if (!bookingData) {
      navigate('/dashboard');
      return;
    }
    
    // Fetch resort details to display
    fetch('http://localhost:5000/api/resorts')
      .then(res => res.json())
      .then(data => {
        const found = data.find(r => r.id === bookingData.resortId);
        setResort(found);
      })
      .catch(err => console.error(err));
  }, [bookingData, navigate]);

  if (!bookingData || !user || !resort) {
    return <div className="page-container container"><p>Loading Receipt...</p></div>;
  }

  const handlePrint = async () => {
    // Hide the print-btn-wrapper temporarily while capturing
    const btnWrapper = document.querySelector('.print-btn-wrapper');
    if (btnWrapper) btnWrapper.style.display = 'none';

    const receiptElement = document.getElementById('receipt-print-area');
    if (!receiptElement) return;

    try {
      const canvas = await html2canvas(receiptElement, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Receipt_Booking_${bookingData.id}.pdf`);
    } catch (err) {
      console.error('Error generating PDF', err);
      alert('Failed to generate PDF Receipt.');
    } finally {
      // Restore the print buttons
      if (btnWrapper) btnWrapper.style.display = 'block';
    }
  };

  return (
    <main className="page-container">
      <div className="receipt-container" id="receipt-print-area">
        
        <div className="receipt-header">
          <div className="receipt-brand">
            <h2>Serenity<span>India</span>.</h2>
            <p style={{fontSize:'0.9rem', color:'#666'}}>Official Booking Invoice</p>
          </div>
          <div className="receipt-meta">
            <p><strong>Booking ID:</strong> #{bookingData.id}</p>
            <p><strong>Date:</strong> {new Date(bookingData.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="receipt-section">
          <h3>Guest Details</h3>
          <div className="receipt-detail">
            <span>Name:</span>
            <span><strong>{user.name}</strong></span>
          </div>
          <div className="receipt-detail">
            <span>Email:</span>
            <span>{user.email}</span>
          </div>
        </div>

        <div className="receipt-section">
          <h3>Reservation Details</h3>
          <div className="receipt-detail">
            <span>Destination:</span>
            <span><strong>{resort.title}</strong>, {resort.location}</span>
          </div>
          <div className="receipt-detail">
            <span>Check-in:</span>
            <span>{new Date(bookingData.checkIn).toLocaleDateString()}</span>
          </div>
          <div className="receipt-detail">
            <span>Check-out:</span>
            <span>{new Date(bookingData.checkOut).toLocaleDateString()}</span>
          </div>
          <div className="receipt-detail">
            <span>Room Type:</span>
            <span style={{textTransform:'capitalize'}}>{bookingData.roomType}</span>
          </div>
          <div className="receipt-detail">
            <span>Guests:</span>
            <span>{bookingData.guests}</span>
          </div>
        </div>

        <div className="receipt-total">
          <div style={{display:'flex', justifyContent:'space-between', fontSize:'1.1rem', fontWeight:'500', marginBottom:'10px'}}>
            <span>Payment Status:</span>
            <span style={{color: (bookingData.paymentStatus || 'Pending') === 'Paid' ? '#166534' : 'inherit'}}>{bookingData.paymentStatus || 'Pending'}</span>
          </div>
          <div style={{display:'flex', justifyContent:'space-between'}}>
            <span>Total Paid:</span>
            <span>₹{(bookingData.totalCost || 0).toLocaleString('en-IN')}</span>
          </div>
        </div>
        
        <div className="print-btn-wrapper">
          <p style={{marginBottom: '20px', color: '#666'}}>Thank you for choosing Serenity Resorts.</p>
          <div style={{display:'flex', justifyContent:'center', gap:'15px'}}>
            <button className="btn-secondary" onClick={handlePrint}>Print / Download PDF</button>
            <Link to="/dashboard" className="btn-primary">View Dashboard</Link>
          </div>
        </div>

      </div>
    </main>
  );
};

export default Receipt;
