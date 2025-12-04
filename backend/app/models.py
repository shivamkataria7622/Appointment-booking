from .database import Base
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
import enum


class AppointmentStatus(enum.Enum):
    booked = "booked"
    cancelled = "cancelled"
    completed = "completed"


class Doctor(Base):
    __tablename__ = "doctors"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    specialty = Column(String, nullable=False)
    working_hours = Column(String, nullable=False)  # e.g., '09:00-17:00'

    # Relationship to appointments
    appointments = relationship("Appointment", back_populates="doctor")


class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)
    patient_name = Column(String, nullable=False)
    start_time = Column(DateTime, nullable=False)
    end_time = Column(DateTime, nullable=False)
    status = Column(Enum(AppointmentStatus), nullable=False, default=AppointmentStatus.booked)
    doctor_id = Column(Integer, ForeignKey("doctors.id"), nullable=False)

    # Relationship to doctor
    doctor = relationship("Doctor", back_populates="appointments")
