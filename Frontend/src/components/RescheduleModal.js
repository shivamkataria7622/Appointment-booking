import React, { useState, useEffect } from 'react';
import Modal from 'react-modal';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import api from '../services/api';

// Set the app element for accessibility
Modal.setAppElement('#root');

function RescheduleModal({ isOpen, onRequestClose, appointment }) {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [availableSlots, setAvailableSlots] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState('');

    // Fetch available slots when date changes
    useEffect(() => {
        if (isOpen && appointment && selectedDate) {
            fetchAvailableSlots();
        }
    }, [selectedDate, isOpen, appointment]);

    const fetchAvailableSlots = async () => {
        if (!appointment) return;

        setIsLoading(true);
        setError(null);

        try {
            // Format date as YYYY-MM-DD
            const formattedDate = selectedDate.toISOString().split('T')[0];
            const response = await api.get(`/doctor/${appointment.doctor_id}/slots`, {
                params: { target_date: formattedDate }
            });

            setAvailableSlots(response.data.available_slots || []);
        } catch (err) {
            const errorMessage = err.response?.data?.detail || 'Failed to fetch available slots';
            setError(errorMessage);
            console.error('Error fetching slots:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSlotClick = async (slot) => {
        if (!appointment) return;

        setIsLoading(true);
        setError(null);
        setSuccessMessage('');

        try {
            // Calculate end time (1 hour after start)
            const startTime = new Date(slot);
            const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

            await api.put(`/appointments/${appointment.id}/reschedule`, {
                new_start_time: startTime.toISOString(),
                new_end_time: endTime.toISOString()
            });

            setSuccessMessage('Appointment rescheduled successfully!');
            setTimeout(() => {
                onRequestClose(true); // Pass true to indicate success
            }, 1500);
        } catch (err) {
            const errorMessage = err.response?.data?.detail || 'Failed to reschedule appointment';
            setError(errorMessage);
            console.error('Error rescheduling appointment:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDateChange = (date) => {
        setSelectedDate(date);
        setError(null);
        setSuccessMessage('');
    };

    if (!appointment) return null;

    return (
        <Modal
            isOpen={isOpen}
            onRequestClose={() => onRequestClose(false)}
            contentLabel="Reschedule Appointment"
            style={{
                content: {
                    top: '50%',
                    left: '50%',
                    right: 'auto',
                    bottom: 'auto',
                    marginRight: '-50%',
                    transform: 'translate(-50%, -50%)',
                    padding: '30px',
                    borderRadius: '10px',
                    maxWidth: '700px',
                    width: '90%',
                    maxHeight: '90vh',
                    overflow: 'auto'
                },
                overlay: {
                    backgroundColor: 'rgba(0, 0, 0, 0.75)'
                }
            }}
        >
            <h2>Reschedule Appointment</h2>
            <div style={{ marginBottom: '20px' }}>
                <p><strong>Patient:</strong> {appointment.patient_name}</p>
                <p><strong>Current Time:</strong> {new Date(appointment.start_time).toLocaleString()}</p>
            </div>

            <h3>Select a New Date:</h3>
            <div style={{ marginBottom: '20px' }}>
                <Calendar
                    onChange={handleDateChange}
                    value={selectedDate}
                    minDate={new Date()}
                />
            </div>

            <h3>Available Time Slots:</h3>
            {isLoading && <p>Loading available slots...</p>}
            {error && <p style={{ color: 'red' }}>{error}</p>}
            {successMessage && <p style={{ color: 'green' }}>{successMessage}</p>}

            {!isLoading && availableSlots.length === 0 && !error && (
                <p>No available slots for this date.</p>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '20px' }}>
                {availableSlots.map((slot, index) => (
                    <button
                        key={index}
                        onClick={() => handleSlotClick(slot)}
                        disabled={isLoading}
                        style={{
                            padding: '10px',
                            borderRadius: '5px',
                            border: '1px solid #4CAF50',
                            background: 'white',
                            color: '#4CAF50',
                            cursor: 'pointer',
                            fontWeight: 'bold'
                        }}
                        onMouseOver={(e) => {
                            e.target.style.background = '#4CAF50';
                            e.target.style.color = 'white';
                        }}
                        onMouseOut={(e) => {
                            e.target.style.background = 'white';
                            e.target.style.color = '#4CAF50';
                        }}
                    >
                        {new Date(slot).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </button>
                ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                    onClick={() => onRequestClose(false)}
                    disabled={isLoading}
                    style={{
                        padding: '10px 20px',
                        borderRadius: '5px',
                        border: '1px solid #ccc',
                        background: 'white',
                        cursor: 'pointer'
                    }}
                >
                    Close
                </button>
            </div>
        </Modal>
    );
}

export default RescheduleModal;
