from fastapi import FastAPI, Depends, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, date, time, timedelta
import pytz
import json
import asyncio
import uuid
import httpx  # Add this for making HTTP requests to your agent service

from . import models, schemas
from .database import get_db, engine, Base
# Import your existing agent - adjust the path to where your agent file is located
# For example, if your agent is in a file called 'my_agent.py' in the same directory:
# from .my_agent import root_agent

# Create the FastAPI app instance
app = FastAPI()

# Add CORS middleware
import os
origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Startup event handler to create tables
@app.on_event("startup")
def startup_event():
    Base.metadata.create_all(bind=engine)


# GET /doctors/ - Get all doctors
@app.get("/doctors/", response_model=List[schemas.Doctor])
def get_doctors(db: Session = Depends(get_db)):
    doctors = db.query(models.Doctor).all()
    return doctors


# POST /doctors/ - Create a new doctor
@app.post("/doctors/", response_model=schemas.Doctor)
def create_doctor(doctor: schemas.DoctorCreate, db: Session = Depends(get_db)):
    db_doctor = models.Doctor(**doctor.dict())
    db.add(db_doctor)
    db.commit()
    db.refresh(db_doctor)
    return db_doctor


# POST /appointments/ - Create a new booked appointment
@app.post("/appointments/", response_model=schemas.Appointment)
def create_appointment(appointment: schemas.AppointmentCreate, db: Session = Depends(get_db)):
    try:
        # Check if doctor exists
        doctor = db.query(models.Doctor).filter(models.Doctor.id == appointment.doctor_id).first()
        if not doctor:
            raise HTTPException(status_code=404, detail="Doctor not found")
        
        # Make appointment.start_time timezone-aware if it isn't already
        appointment_start = appointment.start_time
        if appointment_start.tzinfo is None:
            appointment_start = appointment_start.replace(tzinfo=pytz.UTC)
        
        current_time = datetime.now(pytz.UTC)
        
        # Check if appointment is in the past
        if appointment_start < current_time:
            raise HTTPException(status_code=400, detail="Cannot schedule appointments in the past")
        
        # Check if appointment is on a weekend
        if appointment.start_time.weekday() in [5, 6]:  # Saturday=5, Sunday=6
            raise HTTPException(status_code=400, detail="Cannot schedule appointments on weekends")
        
        # Check for conflicts with other appointments (double-booking prevention)
        conflict = db.query(models.Appointment).filter(
            models.Appointment.doctor_id == appointment.doctor_id,
            models.Appointment.status == models.AppointmentStatus.booked,
            models.Appointment.start_time == appointment.start_time
        ).first()
        
        if conflict:
            raise HTTPException(status_code=409, detail="This time slot is already booked for this doctor")
        
        db_appointment = models.Appointment(
            **appointment.dict(),
            status=models.AppointmentStatus.booked
        )
        db.add(db_appointment)
        db.commit()
        db.refresh(db_appointment)
        return db_appointment
        
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


# GET /appointments/ - Get all booked appointments
@app.get("/appointments/", response_model=List[schemas.Appointment])
def get_appointments(db: Session = Depends(get_db)):
    appointments = db.query(models.Appointment).filter(
        models.Appointment.status == models.AppointmentStatus.booked
    ).all()
    return appointments


# GET /doctor/{doctor_id}/slots - Get available 1-hour slots for a specific date
@app.get("/doctor/{doctor_id}/slots")
def get_available_slots(doctor_id: int, target_date: date, db: Session = Depends(get_db)):
    # Check if doctor exists
    doctor = db.query(models.Doctor).filter(models.Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    
    # Fetch all booked appointments for this doctor on the target date
    booked_appointments = db.query(models.Appointment).filter(
        models.Appointment.doctor_id == doctor_id,
        models.Appointment.status == models.AppointmentStatus.booked,
        models.Appointment.start_time >= datetime.combine(target_date, time.min),
        models.Appointment.start_time < datetime.combine(target_date + timedelta(days=1), time.min)
    ).all()
    
    # Extract booked start times
    booked_times = {appointment.start_time.time() for appointment in booked_appointments}
    
    # Generate all possible 1-hour slots (9 AM to 5 PM)
    all_slots = []
    for hour in range(9, 17):  # 9 AM to 4 PM (last slot starts at 4 PM)
        slot_time = time(hour, 0)
        if slot_time not in booked_times:
            slot_datetime = datetime.combine(target_date, slot_time)
            all_slots.append(slot_datetime.isoformat())
    
    return {"available_slots": all_slots}


# PUT /appointments/{appointment_id}/reschedule - Reschedule an appointment
@app.put("/appointments/{appointment_id}/reschedule", response_model=schemas.Appointment)
def reschedule_appointment(
    appointment_id: int,
    reschedule_request: schemas.RescheduleRequest,
    db: Session = Depends(get_db)
):
    try:
        # Fetch the original appointment
        appointment = db.query(models.Appointment).filter(
            models.Appointment.id == appointment_id
        ).first()
        
        if not appointment:
            raise HTTPException(status_code=404, detail="Appointment not found")
        
        # Make times timezone-aware for comparison
        appointment_start = appointment.start_time
        if appointment_start.tzinfo is None:
            appointment_start = appointment_start.replace(tzinfo=pytz.UTC)
        
        new_start = reschedule_request.new_start_time
        if new_start.tzinfo is None:
            new_start = new_start.replace(tzinfo=pytz.UTC)
        
        current_time = datetime.now(pytz.UTC)
        
        # Check if appointment is in the past
        if appointment_start < current_time:
            raise HTTPException(status_code=400, detail="Cannot reschedule past appointments")
        
        # Check if new time is on a weekend
        if reschedule_request.new_start_time.weekday() in [5, 6]:  # Saturday=5, Sunday=6
            raise HTTPException(status_code=400, detail="Doctor is not available on weekends")
        
        # Check for conflicts with other appointments
        conflict = db.query(models.Appointment).filter(
            models.Appointment.doctor_id == appointment.doctor_id,
            models.Appointment.id != appointment_id,
            models.Appointment.status == models.AppointmentStatus.booked,
            models.Appointment.start_time == reschedule_request.new_start_time
        ).first()
        
        if conflict:
            raise HTTPException(status_code=409, detail="Slot already taken")
        
        # Update the appointment
        appointment.start_time = reschedule_request.new_start_time
        appointment.end_time = reschedule_request.new_end_time
        
        db.commit()
        db.refresh(appointment)
        return appointment
        
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


# DELETE /appointments/{appointment_id} - Cancel an appointment
@app.delete("/appointments/{appointment_id}")
def cancel_appointment(appointment_id: int, db: Session = Depends(get_db)):
    # Fetch the appointment
    appointment = db.query(models.Appointment).filter(
        models.Appointment.id == appointment_id
    ).first()
    
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    
    # Make times timezone-aware for comparison
    appointment_start = appointment.start_time
    if appointment_start.tzinfo is None:
        appointment_start = appointment_start.replace(tzinfo=pytz.UTC)
    
    current_time = datetime.now(pytz.UTC)
    
    # Check if appointment is in the past
    if appointment_start < current_time:
        raise HTTPException(status_code=400, detail="Cannot cancel past appointments")
    
    # Update status to cancelled
    appointment.status = models.AppointmentStatus.cancelled
    
    db.commit()
    
    return {"message": "Appointment cancelled"}


# AI Agent Chat Streaming Endpoint
async def generate_chat_stream(messages: List[schemas.ChatMessage], user_id: Optional[str], session_id: Optional[str], db: Session):
    """Generate streaming chat responses using your Google ADK agent."""
    
    # Create a unique ID for this completion
    completion_id = f"chatcmpl-{uuid.uuid4().hex[:8]}"
    created_timestamp = int(datetime.now().timestamp())
    
    # Get the user's last message
    user_message = messages[-1].content if messages else ""
    
    try:
        # Connect to your running Google ADK agent service on port 8000
        agent_url = "http://localhost:5000"
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{agent_url}/run",  # Adjust endpoint if needed
               json={"input": user_message},
                timeout=30.0
            )
            if response.status_code == 200:
                response_data = response.json()
                # ADK usually returns response in "output" field
                ai_response = response_data.get("output", response_data.get("response", "No response from agent"))
            else:
                ai_response = f"Agent service returned status {response.status_code}"
    except httpx.ConnectError:
        ai_response = "Could not connect to the AI agent service. Make sure it's running on port 8000."
    except httpx.TimeoutException:
        ai_response = "The AI agent service took too long to respond. Please try again."
     
    except Exception as e:
        ai_response = f"I apologize, but I encountered an error: {str(e)}. Please try again or contact support if the issue persists."
    
    # Stream the response word by word
    words = ai_response.split()
    
    # Send initial chunk with role
    initial_chunk = schemas.StreamingResponse(
        id=completion_id,
        object="chat.completion.chunk",
        created=created_timestamp,
        model="gemini-2.0-flash",
        choices=[
            schemas.StreamingChoice(
                index=0,
                delta=schemas.DeltaContent(role="assistant", content=""),
                finish_reason=None
            )
        ]
    )
    yield f"data: {initial_chunk.json()}\n\n"
    
    # Stream each word
    for word in words:
        chunk = schemas.StreamingResponse(
            id=completion_id,
            object="chat.completion.chunk",
            created=created_timestamp,
            model="gemini-2.0-flash",
            choices=[
                schemas.StreamingChoice(
                    index=0,
                    delta=schemas.DeltaContent(content=f"{word} "),
                    finish_reason=None
                )
            ]
        )
        yield f"data: {chunk.json()}\n\n"
        await asyncio.sleep(0.05)  # Small delay to simulate streaming
    
    # Send final chunk with finish_reason
    final_chunk = schemas.StreamingResponse(
        id=completion_id,
        object="chat.completion.chunk",
        created=created_timestamp,
        model="gemini-2.0-flash",
        choices=[
            schemas.StreamingChoice(
                index=0,
                delta=schemas.DeltaContent(),
                finish_reason="stop"
            )
        ]
    )
    yield f"data: {final_chunk.json()}\n\n"
    yield "data: [DONE]\n\n"


@app.post("/v1/chat/completions")
async def chat_completions(
    request: schemas.ChatCompletionRequest,
    user_id: Optional[str] = Header(None),
    session_id: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    """
    Handle chat completion requests with streaming support.
    Compatible with OpenAI API format, now powered by Google ADK agents.
    """
    if request.stream:
        return StreamingResponse(
            generate_chat_stream(request.messages, user_id, session_id, db),
            media_type="text/event-stream"
        )
    else:
        # Non-streaming response (optional)
        raise HTTPException(status_code=400, detail="Non-streaming mode not yet implemented")
