"""
Script to populate the database with sample doctors and appointments
Run this from the backend directory: python populate_data.py
"""
import requests
from datetime import datetime, timedelta

BASE_URL = "http://localhost:8000"

def create_doctor():
    """Create a sample doctor"""
    doctor_data = {
        "name": "Dr. Sarah Johnson",
        "specialty": "General Practitioner",
        "working_hours": "09:00-17:00"
    }
    
    response = requests.post(f"{BASE_URL}/doctors/", json=doctor_data)
    if response.status_code == 200:
        doctor = response.json()
        print(f"✓ Created doctor: {doctor['name']} (ID: {doctor['id']})")
        return doctor
    else:
        print(f"✗ Failed to create doctor: {response.text}")
        return None

def create_appointment(doctor_id, patient_name, hours_from_now):
    """Create a sample appointment"""
    start_time = datetime.now() + timedelta(hours=hours_from_now)
    end_time = start_time + timedelta(hours=1)
    
    appointment_data = {
        "patient_name": patient_name,
        "start_time": start_time.isoformat(),
        "end_time": end_time.isoformat(),
        "doctor_id": doctor_id
    }
    
    response = requests.post(f"{BASE_URL}/appointments/", json=appointment_data)
    if response.status_code == 200:
        appointment = response.json()
        print(f"✓ Created appointment for {patient_name} at {start_time.strftime('%Y-%m-%d %H:%M')}")
        return appointment
    else:
        print(f"✗ Failed to create appointment: {response.text}")
        return None

def main():
    print("Populating database with sample data...\n")
    
    # Create a doctor
    doctor = create_doctor()
    if not doctor:
        print("Failed to create doctor. Exiting.")
        return
    
    print("\nCreating appointments...")
    
    # Create several appointments
    appointments = [
        ("John Smith", 24),      # Tomorrow, same time
        ("Emma Wilson", 48),     # Day after tomorrow
        ("Michael Brown", 72),   # 3 days from now
        ("Lisa Anderson", 96),   # 4 days from now
    ]
    
    for patient_name, hours in appointments:
        create_appointment(doctor['id'], patient_name, hours)
    
    print("\n✓ Database populated successfully!")
    print(f"\nVisit http://localhost:3000 to see your appointments")

if __name__ == "__main__":
    main()
