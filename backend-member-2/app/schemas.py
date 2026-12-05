
from pydantic import BaseModel, Field
from typing import Optional, Any
from datetime import datetime


class ExecutionCreate(BaseModel):
    execution_id: str
    agent: str


class ExecutionResponse(BaseModel):
    execution_id: str
    agent: str
    status: str
    started_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class EventCreate(BaseModel):
    execution_id: str
    agent: str
    tool: str
    timestamp: datetime

    input: Optional[Any] = None
    output: Optional[Any] = None

    status: str
    error: Optional[str] = None
    attempt: int = Field(default=1, ge=1)

class DebugReportCreate(BaseModel):
    execution_id: str
    tool: str
    error: str
    explanation: str
    suggestion: str


class DebugReportResponse(BaseModel):
    id: int
    execution_id: str
    tool: str
    error: str
    explanation: str
    suggestion: str

    class Config:
        from_attributes = True
