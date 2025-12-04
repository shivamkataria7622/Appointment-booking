import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Dashboard from './Dashboard';
import ChatBot from './ChatBot';

function HomePage({ onNavigateToAppointments }) {
    const [activeTab, setActiveTab] = useState('dashboard');

    const handleTabChange = (tab) => {
        if (tab === 'appointments') {
            onNavigateToAppointments();
        } else {
            setActiveTab(tab);
        }
    };

    const handleLogout = () => {
        alert('Logout functionality coming soon!');
    };

    return (
        <div className="homepage-wrapper">
            <Sidebar
                activeTab={activeTab}
                onTabChange={handleTabChange}
                onLogout={handleLogout}
            />

            <div className="main-content">
                {activeTab === 'dashboard' && <Dashboard userName="Test Doctor." />}
                {activeTab === 'sessions' && <div className="coming-soon">Sessions - Coming Soon</div>}
                {activeTab === 'patients' && <div className="coming-soon">Patients - Coming Soon</div>}
                {activeTab === 'settings' && <div className="coming-soon">Settings - Coming Soon</div>}
            </div>

            <ChatBot />
        </div>
    );
}

export default HomePage;
