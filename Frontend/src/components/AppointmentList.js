import React from 'react';

function AppointmentList({ appointments, onRescheduleClick, onCancelClick }) {
    if (!appointments || appointments.length === 0) {
        return <p>No appointments found.</p>;
    }

    return (
        <div className="appointment-list">
            <h2>Your Appointments</h2>
            {appointments.map((appointment) => (
                <div key={appointment.id} className="appointment-item">
                    <div className="appointment-details">
                        <p><strong>Patient:</strong> {appointment.patient_name}</p>
                        <p><strong>Doctor ID:</strong> {appointment.doctor_id}</p>
                        <p><strong>Start Time:</strong> {new Date(appointment.start_time).toLocaleString()}</p>
                        <p><strong>End Time:</strong> {new Date(appointment.end_time).toLocaleString()}</p>
                        <p><strong>Status:</strong> {appointment.status}</p>
                    </div>
                    <div className="appointment-actions">
                        <button
                            className="btn btn-reschedule"
                            onClick={() => onRescheduleClick(appointment)}
                        >
                            Reschedule
                        </button>
                        <button
                            className="btn btn-cancel"
                            onClick={() => onCancelClick(appointment)}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default AppointmentList;
