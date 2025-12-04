import React from 'react';
import '../styles/Sidebar.css';

function Sidebar({ activeTab, onTabChange, onLogout }) {
    const menuItems = [
        { id: 'dashboard', icon: '📊', label: 'Dashboard' },
        { id: 'appointments', icon: '📅', label: 'My Appointments' },
        { id: 'sessions', icon: '🎯', label: 'My Sessions' },
        { id: 'patients', icon: '👥', label: 'My Patients' },
        { id: 'settings', icon: '⚙️', label: 'Settings' }
    ];

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <h2 className="logo">MediCare</h2>
            </div>

            <button className="logout-btn" onClick={onLogout}>
                Log out
            </button>

            <nav className="sidebar-nav">
                {menuItems.map(item => (
                    <button
                        key={item.id}
                        className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                        onClick={() => onTabChange(item.id)}
                    >
                        <span className="nav-icon">{item.icon}</span>
                        <span className="nav-label">{item.label}</span>
                    </button>
                ))}
            </nav>
        </div>
    );
}

export default Sidebar;
