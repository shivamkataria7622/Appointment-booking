"""
Script to add more doctors to the database
Run this from the backend directory: python add_more_doctors.py
"""
import requests

BASE_URL = "http://localhost:8000"

def create_doctor(name, specialty, working_hours="09:00-17:00"):
    """Create a doctor"""
    doctor_data = {
        "name": name,
        "specialty": specialty,
        "working_hours": working_hours
    }
    
    response = requests.post(f"{BASE_URL}/doctors/", json=doctor_data)
    if response.status_code == 200:
        doctor = response.json()
        print(f"✓ Created doctor: {doctor['name']} - {doctor['specialty']} (ID: {doctor['id']})")
        return doctor
    else:
        print(f"✗ Failed to create doctor: {response.text}")
        return None

def main():
    print("Adding more doctors to the database...\n")
    
    doctors = [
        ("Dr. Michael Chen", "Cardiologist"),
        ("Dr. Emily Rodriguez", "Pediatrician"),
        ("Dr. James Wilson", "Orthopedic Surgeon"),
        ("Dr. Sophia Patel", "Dermatologist"),
        ("Dr. David Thompson", "Neurologist"),
        ("Dr. Olivia Martinez", "Psychiatrist"),
        ("Dr. Robert Lee", "Dentist"),
        ("Dr. Amanda Foster", "ENT Specialist"),
    ]
    
    for name, specialty in doctors:
        create_doctor(name, specialty)
    
    print(f"\n✓ Successfully added {len(doctors)} more doctors!")
    print("Refresh your frontend to see all doctors in the dropdown.")

if __name__ == "__main__":
    main()
