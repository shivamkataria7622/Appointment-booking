import React, { useState } from 'react';
import Modal from 'react-modal';
import api from '../services/api';

// Set the app element for accessibility
Modal.setAppElement('#root');

function CancelModal({ isOpen, onRequestClose, appointment }) {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleConfirmCancel = async () => {
        if (!appointment) return;

        setIsLoading(true);
        setError(null);

        try {
            await api.delete(`/appointments/${appointment.id}`);
            alert('Appointment cancelled successfully!');
            onRequestClose(true); // Pass true to indicate success
        } catch (err) {
            const errorMessage = err.response?.data?.detail || 'Failed to cancel appointment';
            setError(errorMessage);
            console.error('Error cancelling appointment:', err);
        } finally {
            setIsLoading(false);
        }
    };

    if (!appointment) return null;

    return (
        <Modal
            isOpen={isOpen}
            onRequestClose={() => onRequestClose(false)}
            contentLabel="Cancel Appointment"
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
                    maxWidth: '500px',
                    width: '90%'
                },
                overlay: {
                    backgroundColor: 'rgba(0, 0, 0, 0.75)'
                }
            }}
        >
            <h2>Cancel Appointment</h2>
            <p>Are you sure you want to cancel this appointment?</p>
            <div style={{ marginTop: '20px', marginBottom: '20px' }}>
                <p><strong>Patient:</strong> {appointment.patient_name}</p>
                <p><strong>Time:</strong> {new Date(appointment.start_time).toLocaleString()}</p>
            </div>

            {error && <p style={{ color: 'red', marginBottom: '15px' }}>{error}</p>}

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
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
                    No, Keep It
                </button>
                <button
                    onClick={handleConfirmCancel}
                    disabled={isLoading}
                    style={{
                        padding: '10px 20px',
                        borderRadius: '5px',
                        border: 'none',
                        background: '#f44336',
                        color: 'white',
                        cursor: 'pointer'
                    }}
                >
                    {isLoading ? 'Cancelling...' : 'Yes, Cancel'}
                </button>
            </div>
        </Modal>
    );
}

export default CancelModal;
