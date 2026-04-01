import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const OwnerDashboard = () => {
    const [activeTab, setActiveTab] = useState('Analytics');
    const [analytics, setAnalytics] = useState({ totalBookings: 0, revenue: 0, occupancyRate: "0%" });

    useEffect(() => {
        fetch('http://localhost:5000/api/analytics')
           .then(res => res.json())
           .then(data => setAnalytics(data));
    }, []);

    const handleGeneratePDF = async () => {
        const dashboardElement = document.getElementById('dashboard-print-area');
        if (!dashboardElement) return;
        
        try {
            const canvas = await html2canvas(dashboardElement, { scale: 2 });
            const imgData = canvas.toDataURL('image/png');
            
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save('Serenity_Analytics_Report.pdf');
        } catch (err) {
            console.error('Error generating PDF', err);
            alert('Failed to generate PDF.');
        }
    };

    const handleDownloadLedger = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/admin/bookings');
            const bookings = await res.json();
            
            let csvContent = "data:text/csv;charset=utf-8,";
            csvContent += "Booking ID,User ID,User Name,User Email,Check-in,Check-out,Room Type,Total Cost,Status\n";
            
            bookings.forEach(b => {
                const safeName = b.user?.name ? `"${b.user.name}"` : "N/A";
                const safeEmail = b.user?.email ? b.user.email : "N/A";
                const cost = b.totalCost || 0;
                csvContent += `${b.id},${b.userId},${safeName},${safeEmail},${b.checkIn},${b.checkOut},${b.roomType},${cost},${b.status}\n`;
            });
            
            const encodedUri = encodeURI(csvContent);
            const link = document.createElement("a");
            link.setAttribute("href", encodedUri);
            link.setAttribute("download", "Serenity_Financial_Ledger.csv");
            document.body.appendChild(link); // Required for FF
            link.click();
            document.body.removeChild(link);
        } catch(err) {
            console.error("Error downloading ledger", err);
            alert("Failed to download ledger.");
        }
    };

    const renderContent = () => {
        if (activeTab === 'Financials') {
            return (
                <div>
                    <h2 className="gold-accent">Financial Overview</h2>
                    <p style={{marginTop:'20px', color: 'var(--text-muted)'}}>Detailed financial metrics and projections.</p>
                    <div className="action-panel" style={{marginTop:'20px'}}>
                        <h4>Net Margin: 34%</h4>
                        <p>Total Expenses this month: ₹1,200,000</p>
                        <button className="btn-outline" style={{marginTop:'10px'}} onClick={handleDownloadLedger}>Download Ledger</button>
                    </div>
                </div>
            )
        }
        if (activeTab === 'Reports') {
            return (
                <div>
                    <h2 className="gold-accent">Operational Reports</h2>
                    <p style={{marginTop:'20px', color: 'var(--text-muted)'}}>Generate and review performance reports.</p>
                    <div className="stats-grid" style={{marginTop:'20px'}}>
                        <div className="stat-card" style={{cursor:'pointer', border:'2px solid var(--accent-color)'}} onClick={handleGeneratePDF}>
                            <h4>Monthly Growth</h4>
                            <p className="gold-text">Generate PDF</p>
                        </div>
                        <div className="stat-card" style={{cursor:'pointer'}}>
                            <h4>Staff Performance</h4>
                            <p className="gold-text">View Online</p>
                        </div>
                    </div>
                </div>
            )
        }
        return (
            <>
                <h2 className="gold-accent">Resort Portfolio Analytics</h2>
                <div className="analytics-grid">
                    <div className="analytics-card">
                        <div className="icon">📈</div>
                        <div className="info">
                            <h4>Total Bookings</h4>
                            <h2>{analytics.totalBookings}</h2>
                        </div>
                    </div>
                    <div className="analytics-card">
                        <div className="icon">💰</div>
                        <div className="info">
                            <h4>Gross Revenue</h4>
                            <h2>₹{analytics.revenue.toLocaleString()}</h2>
                        </div>
                    </div>
                    <div className="analytics-card">
                        <div className="icon">🏨</div>
                        <div className="info">
                            <h4>Avg Occupancy</h4>
                            <h2>{analytics.occupancyRate}</h2>
                        </div>
                    </div>
                </div>
                
                <div className="chart-placeholder">
                    <h3>Revenue Pipeline</h3>
                    <div className="mock-chart">
                        <div className="bar" style={{height: "60%"}}></div>
                        <div className="bar" style={{height: "80%"}}></div>
                        <div className="bar" style={{height: "40%"}}></div>
                        <div className="bar" style={{height: "100%", background: "var(--accent-color)"}}></div>
                        <div className="bar" style={{height: "70%"}}></div>
                    </div>
                </div>
            </>
        )
    };

    return (
        <div className="dashboard-layout container section">
            <aside className="dashboard-sidebar hide-on-print">
                <h3>Executive View</h3>
                <ul>
                    <li className={activeTab === 'Analytics' ? 'active' : ''} onClick={() => setActiveTab('Analytics')} style={{cursor:'pointer'}}>Analytics</li>
                    <li className={activeTab === 'Financials' ? 'active' : ''} onClick={() => setActiveTab('Financials')} style={{cursor:'pointer'}}>Financials</li>
                    <li className={activeTab === 'Reports' ? 'active' : ''} onClick={() => setActiveTab('Reports')} style={{cursor:'pointer'}}>Reports</li>
                </ul>
            </aside>
            <main className="dashboard-main" id="dashboard-print-area">
                {renderContent()}
            </main>
        </div>
    );
};
export default OwnerDashboard;
