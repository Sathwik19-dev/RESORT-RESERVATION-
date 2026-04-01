import React, { useState, useEffect } from 'react';

const WorkerDashboard = () => {
    const [activeTab, setActiveTab] = useState('My Tasks');
    const [tasks, setTasks] = useState([]);

    useEffect(() => {
        fetch('http://localhost:5000/api/tasks')
            .then(res => res.json())
            .then(data => setTasks(data));
    }, []);

    const toggleStatus = async (task) => {
        const newStatus = task.status === 'Pending' ? 'Completed' : 'Pending';
        try {
            await fetch(`http://localhost:5000/api/tasks/${task.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            setTasks(tasks.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
        } catch (e) {
            console.error(e);
        }
    };

    const renderContent = () => {
        if (activeTab === 'Schedule') {
            return (
                <div>
                    <h2 className="gold-accent">Upcoming Schedule</h2>
                    <p style={{marginTop:'20px', color: 'var(--text-muted)'}}>Your detailed weekly schedule will appear here.</p>
                    <div className="action-panel" style={{marginTop:'20px'}}>
                        <h4>Shift: 08:00 AM - 04:00 PM</h4>
                        <p>Area: Main Resort Pool & Spa</p>
                    </div>
                </div>
            )
        }
        return (
            <>
                <h2 className="gold-accent">Assigned Tasks</h2>
                <div className="task-list">
                    {tasks.map(t => (
                        <div key={t.id} className={`task-card ${t.status.toLowerCase()}`}>
                            <div className="task-info">
                                <h4>{t.type}</h4>
                                <p>{t.description}</p>
                                <span className={`badge ${t.status === 'Pending' ? 'badge-warning' : 'badge-success'}`}>
                                    {t.status}
                                </span>
                            </div>
                            <button className="btn-outline" onClick={() => toggleStatus(t)}>
                                Mark {t.status === 'Pending' ? 'Completed' : 'Pending'}
                            </button>
                        </div>
                    ))}
                    {tasks.length === 0 && <p>No tasks currently assigned.</p>}
                </div>
            </>
        )
    };

    return (
        <div className="dashboard-layout container section">
            <aside className="dashboard-sidebar">
                <h3>Worker Hub</h3>
                <ul>
                    <li className={activeTab === 'My Tasks' ? 'active' : ''} onClick={() => setActiveTab('My Tasks')} style={{cursor:'pointer'}}>My Tasks</li>
                    <li className={activeTab === 'Schedule' ? 'active' : ''} onClick={() => setActiveTab('Schedule')} style={{cursor:'pointer'}}>Schedule</li>
                </ul>
            </aside>
            <main className="dashboard-main">
                {renderContent()}
            </main>
        </div>
    );
};
export default WorkerDashboard;
