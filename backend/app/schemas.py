from pydantic import BaseModel
from datetime import datetime, date
from typing import Optional, List


# Doctor Schemas
class DoctorBase(BaseModel):
    name: str
    specialty: str
    working_hours: str


class DoctorCreate(DoctorBase):
    pass


class Doctor(DoctorBase):
    id: int

    class Config:
        orm_mode = True


# Appointment Schemas
class AppointmentBase(BaseModel):
    patient_name: str
    start_time: datetime
    end_time: datetime
    doctor_id: int


class AppointmentCreate(AppointmentBase):
    pass


class Appointment(AppointmentBase):
    id: int
    status: str

    class Config:
        orm_mode = True


# Reschedule Request Schema
class RescheduleRequest(BaseModel):
    new_start_time: datetime
    new_end_time: datetime


# Chat AI Agent Schemas
class ChatMessage(BaseModel):
    """Model for chat message."""
    role: str
    type: str = "text"
    content: str


class ChatCompletionRequest(BaseModel):
    """Model for chat completion request."""
    messages: List[ChatMessage]
    stream: bool = True


class DeltaContent(BaseModel):
    """Model for delta content in streaming."""
    role: Optional[str] = None
    content: Optional[str] = None


class StreamingChoice(BaseModel):
    """Model for streaming choice."""
    index: int
    delta: DeltaContent
    finish_reason: Optional[str] = None


class StreamingResponse(BaseModel):
    """Model for streaming response."""
    id: str
    object: str = "chat.completion.chunk"
    created: int
    model: str
    choices: List[StreamingChoice]
