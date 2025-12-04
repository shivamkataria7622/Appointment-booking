import React from 'react';
import '../styles/Dashboard.css';

function Dashboard({ userName }) {
    const stats = [
        { id: 1, label: 'All Doctors', count: 1, icon: '🏥' },
        { id: 2, label: 'All Patients', count: 2, icon: '👥' },
        { id: 3, label: 'New Booking', count: 1, icon: '📅' },
        { id: 4, label: 'Today Sessions', count: 0, icon: '🎯' }
    ];

    return (
        <div className="dashboard">
            <div className="welcome-banner">
                <div className="welcome-content">
                    <p className="welcome-text">Welcome!</p>
                    <h1 className="doctor-name">{userName}</h1>
                    <p className="welcome-description">
                        Thanks for joining with us. We are always trying to get you a complete service<br />
                        You can view your daily schedule, Reach Patients Appointment at home!
                    </p>
                    <button className="view-appointments-btn">
                        View My Appointments
                    </button>
                </div>
                <div className="welcome-illustration">
                    <img src="https://cdn-icons-png.flaticon.com/512/2913/2913133.png" alt="Medical" />
                </div>
            </div>

            <div className="dashboard-content">
                <div className="status-section">
                    <h2 className="section-title">Status</h2>
                    <div className="stats-grid">
                        {stats.map(stat => (
                            <div key={stat.id} className="stat-card">
                                <div className="stat-header">
                                    <span className="stat-count">{stat.count}</span>
                                    <span className="stat-icon">{stat.icon}</span>
                                </div>
                                <p className="stat-label">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="sessions-section">
                    <h2 className="section-title">Your Up Coming Sessions until Next week</h2>
                    <table className="sessions-table">
                        <thead>
                            <tr>
                                <th>Session Title</th>
                                <th>Scheduled Date</th>
                                <th>Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td colSpan="3" className="no-data">
                                    <div className="empty-state">
                                        <img src="https://cdn-icons-png.flaticon.com/512/7486/7486744.png" alt="No sessions" width="100" />
                                        <p>No upcoming sessions</p>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
