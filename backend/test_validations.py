"""
Test script to verify weekend and double-booking validations
"""
import requests
from datetime import datetime, timedelta

BASE_URL = "http://localhost:8000"

def test_weekend_booking():
    """Test booking on a weekend (should fail)"""
    print("\n=== Testing Weekend Booking ===")
    
    # Find next Saturday
    today = datetime.now()
    days_until_saturday = (5 - today.weekday()) % 7
    if days_until_saturday == 0:
        days_until_saturday = 7
    next_saturday = today + timedelta(days=days_until_saturday)
    saturday_10am = next_saturday.replace(hour=10, minute=0, second=0, microsecond=0)
    end_time = saturday_10am + timedelta(hours=1)
    
    appointment_data = {
        "patient_name": "Weekend Test Patient",
        "start_time": saturday_10am.isoformat(),
        "end_time": end_time.isoformat(),
        "doctor_id": 1
    }
    
    print(f"Trying to book on Saturday: {saturday_10am.strftime('%Y-%m-%d %A')}")
    response = requests.post(f"{BASE_URL}/appointments/", json=appointment_data)
    
    if response.status_code == 400:
        print(f"✓ PASS: Weekend booking blocked - {response.json()['detail']}")
    else:
        print(f"✗ FAIL: Weekend booking was allowed! Status: {response.status_code}")
        print(f"Response: {response.json()}")

def test_double_booking():
    """Test double booking same time slot (should fail on second attempt)"""
    print("\n=== Testing Double Booking ===")
    
    # Book on a weekday
    today = datetime.now()
    days_until_monday = (0 - today.weekday()) % 7
    if days_until_monday == 0:
        days_until_monday = 7
    next_monday = today + timedelta(days=days_until_monday)
    monday_2pm = next_monday.replace(hour=14, minute=0, second=0, microsecond=0)
    end_time = monday_2pm + timedelta(hours=1)
    
    appointment_data = {
        "patient_name": "First Patient",
        "start_time": monday_2pm.isoformat(),
        "end_time": end_time.isoformat(),
        "doctor_id": 1
    }
    
    print(f"First booking on {monday_2pm.strftime('%Y-%m-%d %A at %I:%M %p')}")
    response1 = requests.post(f"{BASE_URL}/appointments/", json=appointment_data)
    
    if response1.status_code == 200:
        print(f"✓ First appointment created: ID {response1.json()['id']}")
    else:
        print(f"✗ First appointment failed: {response1.json()}")
        return
    
    # Try to book same time
    appointment_data["patient_name"] = "Second Patient"
    print(f"Trying to book same time slot for another patient...")
    response2 = requests.post(f"{BASE_URL}/appointments/", json=appointment_data)
    
    if response2.status_code == 409:
        print(f"✓ PASS: Double booking blocked - {response2.json()['detail']}")
    else:
        print(f"✗ FAIL: Double booking was allowed! Status: {response2.status_code}")
        print(f"Response: {response2.json()}")

def test_past_booking():
    """Test booking in the past (should fail)"""
    print("\n=== Testing Past Appointment Booking ===")
    
    past_time = datetime.now() - timedelta(days=1)
    end_time = past_time + timedelta(hours=1)
    
    appointment_data = {
        "patient_name": "Past Test Patient",
        "start_time": past_time.isoformat(),
        "end_time": end_time.isoformat(),
        "doctor_id": 1
    }
    
    print(f"Trying to book in the past: {past_time.strftime('%Y-%m-%d %I:%M %p')}")
    response = requests.post(f"{BASE_URL}/appointments/", json=appointment_data)
    
    if response.status_code == 400:
        print(f"✓ PASS: Past booking blocked - {response.json()['detail']}")
    else:
        print(f"✗ FAIL: Past booking was allowed! Status: {response.status_code}")
        print(f"Response: {response.json()}")

if __name__ == "__main__":
    print("Starting Backend Validation Tests...")
    print("="*50)
    
    test_weekend_booking()
    test_double_booking()
    test_past_booking()
    
    print("\n" + "="*50)
    print("Tests completed!")
