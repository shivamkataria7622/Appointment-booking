import React, { useState, useEffect } from 'react';
import api from './services/api';
import HomePage from './components/HomePage';
import AppointmentList from './components/AppointmentList';
import RescheduleModal from './components/RescheduleModal';
import CancelModal from './components/CancelModal';
import NewAppointmentForm from './components/NewAppointmentForm';
import './App.css';

function App() {
    const [currentPage, setCurrentPage] = useState('home');
    const [appointments, setAppointments] = useState([]);
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

    // Fetch appointments when navigating to appointments page
    useEffect(() => {
        if (currentPage === 'appointments') {
            fetchAppointments();
        }
    }, [currentPage]);

    const fetchAppointments = async () => {
        try {
            const response = await api.get('/appointments/');
            setAppointments(response.data);
        } catch (error) {
            console.error('Error fetching appointments:', error);
        }
    };

    const handleRescheduleClick = (appointment) => {
        setSelectedAppointment(appointment);
        setIsRescheduleModalOpen(true);
    };

    const handleCancelClick = (appointment) => {
        setSelectedAppointment(appointment);
        setIsCancelModalOpen(true);
    };

    const handleRescheduleModalClose = (shouldRefresh) => {
        setIsRescheduleModalOpen(false);
        setSelectedAppointment(null);
        if (shouldRefresh) {
            fetchAppointments(); // Refresh the appointment list
        }
    };

    const handleCancelModalClose = (shouldRefresh) => {
        setIsCancelModalOpen(false);
        setSelectedAppointment(null);
        if (shouldRefresh) {
            fetchAppointments(); // Refresh the appointment list
        }
    };

    return (
        <div className="App">
            {currentPage === 'home' ? (
                <HomePage onNavigateToAppointments={() => setCurrentPage('appointments')} />
            ) : (
                <>
                    <div className="app-header">
                        <button
                            className="back-button"
                            onClick={() => setCurrentPage('home')}
                        >
                            ← Back to Home
                        </button>
                        <h1>Doctor Appointment Management</h1>
                    </div>

                    <NewAppointmentForm onAppointmentCreated={fetchAppointments} />

                    <AppointmentList
                        appointments={appointments}
                        onRescheduleClick={handleRescheduleClick}
                        onCancelClick={handleCancelClick}
                    />

                    <RescheduleModal
                        isOpen={isRescheduleModalOpen}
                        onRequestClose={handleRescheduleModalClose}
                        appointment={selectedAppointment}
                    />

                    <CancelModal
                        isOpen={isCancelModalOpen}
                        onRequestClose={handleCancelModalClose}
                        appointment={selectedAppointment}
                    />
                </>
            )}
        </div>
    );
}

export default App;
