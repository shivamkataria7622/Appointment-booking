import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import api from '../services/api';

function NewAppointmentForm({ onAppointmentCreated }) {
    const [doctors, setDoctors] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState('');
    const [patientName, setPatientName] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [availableSlots, setAvailableSlots] = useState([]);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState('');
    const [showForm, setShowForm] = useState(false);

    // Fetch doctors on component mount
    useEffect(() => {
        fetchDoctors();
    }, []);

    // Fetch available slots when doctor and date are selected
    useEffect(() => {
        if (selectedDoctor && selectedDate) {
            fetchAvailableSlots();
        }
    }, [selectedDoctor, selectedDate]);

    const fetchDoctors = async () => {
        try {
            const response = await api.get('/doctors/');
            setDoctors(response.data);
        } catch (err) {
            console.error('Error fetching doctors:', err);
            setError('Failed to load doctors');
        }
    };

    const fetchAvailableSlots = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const formattedDate = selectedDate.toISOString().split('T')[0];
            const response = await api.get(`/doctor/${selectedDoctor}/slots`, {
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

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!patientName || !selectedDoctor || !selectedSlot) {
            setError('Please fill in all fields and select a time slot');
            return;
        }

        setIsLoading(true);
        setError(null);
        setSuccessMessage('');

        try {
            const startTime = new Date(selectedSlot);
            const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

            await api.post('/appointments/', {
                patient_name: patientName,
                start_time: startTime.toISOString(),
                end_time: endTime.toISOString(),
                doctor_id: parseInt(selectedDoctor)
            });

            setSuccessMessage('Appointment scheduled successfully!');

            // Reset form
            setPatientName('');
            setSelectedDoctor('');
            setSelectedDate(new Date());
            setSelectedSlot(null);
            setAvailableSlots([]);

            // Notify parent to refresh appointments
            if (onAppointmentCreated) {
                onAppointmentCreated();
            }

            setTimeout(() => {
                setSuccessMessage('');
                setShowForm(false);
            }, 2000);
        } catch (err) {
            const errorMessage = err.response?.data?.detail || 'Failed to schedule appointment';
            setError(errorMessage);
            alert('Error: ' + errorMessage); // Show alert for visibility
            console.error('Error creating appointment:', err);
        } finally {
            setIsLoading(false);
        }
    };

    if (!showForm) {
        return (
            <div style={{ marginBottom: '30px' }}>
                <button
                    onClick={() => setShowForm(true)}
                    style={{
                        padding: '15px 30px',
                        fontSize: '16px',
                        fontWeight: 'bold',
                        borderRadius: '5px',
                        border: 'none',
                        background: '#2196F3',
                        color: 'white',
                        cursor: 'pointer'
                    }}
                >
                    + Schedule New Appointment
                </button>
            </div>
        );
    }

    return (
        <div style={{
            background: '#f9f9f9',
            border: '1px solid #ddd',
            borderRadius: '8px',
            padding: '30px',
            marginBottom: '30px'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>Schedule New Appointment</h2>
                <button
                    onClick={() => setShowForm(false)}
                    style={{
                        padding: '5px 15px',
                        borderRadius: '5px',
                        border: '1px solid #ccc',
                        background: 'white',
                        cursor: 'pointer'
                    }}
                >
                    Close
                </button>
            </div>

            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                        Patient Name:
                    </label>
                    <input
                        type="text"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        required
                        style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '5px',
                            border: '1px solid #ccc',
                            fontSize: '14px'
                        }}
                    />
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                        Select Doctor:
                    </label>
                    <select
                        value={selectedDoctor}
                        onChange={(e) => setSelectedDoctor(e.target.value)}
                        required
                        style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '5px',
                            border: '1px solid #ccc',
                            fontSize: '14px'
                        }}
                    >
                        <option value="">-- Choose a Doctor --</option>
                        {doctors.map((doctor) => (
                            <option key={doctor.id} value={doctor.id}>
                                {doctor.name} - {doctor.specialty}
                            </option>
                        ))}
                    </select>
                </div>

                {selectedDoctor && (
                    <>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                                Select Date:
                            </label>
                            <Calendar
                                onChange={setSelectedDate}
                                value={selectedDate}
                                minDate={new Date()}
                            />
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>
                                Available Time Slots:
                            </label>
                            {isLoading && <p>Loading available slots...</p>}
                            {!isLoading && availableSlots.length === 0 && (
                                <p>No available slots for this date.</p>
                            )}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                                {availableSlots.map((slot, index) => (
                                    <button
                                        key={index}
                                        type="button"
                                        onClick={() => setSelectedSlot(slot)}
                                        style={{
                                            padding: '10px',
                                            borderRadius: '5px',
                                            border: selectedSlot === slot ? '2px solid #2196F3' : '1px solid #ccc',
                                            background: selectedSlot === slot ? '#2196F3' : 'white',
                                            color: selectedSlot === slot ? 'white' : '#333',
                                            cursor: 'pointer',
                                            fontWeight: selectedSlot === slot ? 'bold' : 'normal'
                                        }}
                                    >
                                        {new Date(slot).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </>
                )}

                {error && <p style={{ color: 'red', marginBottom: '15px' }}>{error}</p>}
                {successMessage && <p style={{ color: 'green', marginBottom: '15px' }}>{successMessage}</p>}

                <button
                    type="submit"
                    disabled={isLoading || !selectedSlot}
                    style={{
                        padding: '15px 30px',
                        borderRadius: '5px',
                        border: 'none',
                        background: selectedSlot ? '#4CAF50' : '#ccc',
                        color: 'white',
                        cursor: selectedSlot ? 'pointer' : 'not-allowed',
                        fontSize: '16px',
                        fontWeight: 'bold'
                    }}
                >
                    {isLoading ? 'Scheduling...' : 'Schedule Appointment'}
                </button>
            </form>
        </div>
    );
}

export default NewAppointmentForm;
