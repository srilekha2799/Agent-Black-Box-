
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime, timezone

from app.database import check_db_connection, create_tables, get_db
from app.models import Execution, Event
from app.schemas import ExecutionCreate, ExecutionResponse, EventCreate
from app.models import DebugReport
from app.schemas import DebugReportCreate, DebugReportResponse
app = FastAPI(
    title="Agentic Black Box",
    description="AI Agent Observability Platform",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup():
    create_tables()


@app.get("/")
def home():
    return {
        "message": "Welcome to Agentic Black Box!",
        "status": "Backend is running"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.get("/db-health")
def database_health():
    try:
        check_db_connection()
        return {
            "database": "PostgreSQL",
            "status": "connected"
        }
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed."
        )


# 1. Create Execution
@app.post(
    "/api/executions",
    response_model=ExecutionResponse
)
def create_execution(
    execution: ExecutionCreate,
    db: Session = Depends(get_db)
):
    existing = db.query(Execution).filter(
        Execution.execution_id == execution.execution_id
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Execution already exists"
        )

    new_execution = Execution(
        execution_id=execution.execution_id,
        agent=execution.agent,
        status="running",
        started_at=datetime.now(timezone.utc)
    )

    db.add(new_execution)
    db.commit()
    db.refresh(new_execution)

    return new_execution


# 2. Create Event
@app.post("/api/events", status_code=201)
def create_event(
    event: EventCreate,
    db: Session = Depends(get_db)
):
    execution = db.query(Execution).filter(
        Execution.execution_id == event.execution_id
    ).first()

    if not execution:
        raise HTTPException(
            status_code=404,
            detail="Execution not found"
        )

    new_event = Event(
        execution_id=event.execution_id,
        agent=event.agent,
        tool=event.tool,
        timestamp=event.timestamp,
        input_data=event.input,
        output_data=event.output,
        status=event.status,
        error=event.error,
        attempt=event.attempt
    )

    db.add(new_event)
    db.commit()
    db.refresh(new_event)

    return {
        "message": "Event stored successfully",
        "event_id": new_event.id,
        "execution_id": new_event.execution_id,
        "agent": new_event.agent,
        "tool": new_event.tool,
        "status": new_event.status
    }


# 3. Get All Executions
@app.get("/api/executions")
def get_all_executions(
    db: Session = Depends(get_db)
):
    executions = db.query(Execution).order_by(
        Execution.started_at.desc()
    ).all()

    return [
        {
            "execution_id": execution.execution_id,
            "agent": execution.agent,
            "status": execution.status,
            "started_at": execution.started_at,
            "completed_at": execution.completed_at
        }
        for execution in executions
    ]


# 4. Get Execution Details
@app.get("/api/executions/{execution_id}")
def get_execution_details(
    execution_id: str,
    db: Session = Depends(get_db)
):
    execution = db.query(Execution).filter(
        Execution.execution_id == execution_id
    ).first()

    if not execution:
        raise HTTPException(
            status_code=404,
            detail="Execution not found"
        )

    total_events = db.query(Event).filter(
        Event.execution_id == execution_id
    ).count()

    return {
        "execution_id": execution.execution_id,
        "agent": execution.agent,
        "status": execution.status,
        "started_at": execution.started_at,
        "completed_at": execution.completed_at,
        "total_events": total_events
    }


# 5. Get Execution Events
@app.get("/api/executions/{execution_id}/events")
def get_execution_events(
    execution_id: str,
    db: Session = Depends(get_db)
):
    execution = db.query(Execution).filter(
        Execution.execution_id == execution_id
    ).first()

    if not execution:
        raise HTTPException(
            status_code=404,
            detail="Execution not found"
        )

    events = db.query(Event).filter(
        Event.execution_id == execution_id
    ).order_by(
        Event.timestamp.asc(),
        Event.id.asc()
    ).all()

    return [
        {
            "id": event.id,
            "execution_id": event.execution_id,
            "agent": event.agent,
            "tool": event.tool,
            "timestamp": event.timestamp,
            "input": event.input_data,
            "output": event.output_data,
            "status": event.status,
            "error": event.error,
            "attempt": event.attempt
        }
        for event in events
    ]

# 6. Update Execution Status
@app.patch("/api/executions/{execution_id}/status")
def update_execution_status(
    execution_id: str,
    status: str,
    db: Session = Depends(get_db)
):
    # Find the execution
    execution = db.query(Execution).filter(
        Execution.execution_id == execution_id
    ).first()

    if not execution:
        raise HTTPException(
            status_code=404,
            detail="Execution not found"
        )

    # Validate status
    allowed_statuses = ["running", "completed", "failed"]

    if status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid status. Use running, completed, or failed."
        )

    # Update status
    execution.status = status

    # Update completion time
    if status in ["completed", "failed"]:
        execution.completed_at = datetime.now(timezone.utc)
    else:
        execution.completed_at = None

    db.commit()
    db.refresh(execution)

    return {
        "message": "Execution status updated successfully",
        "execution_id": execution.execution_id,
        "status": execution.status,
        "completed_at": execution.completed_at
    }

@app.post(
    "/api/debug-reports",
    response_model=DebugReportResponse,
    status_code=201
)
def create_debug_report(
    report: DebugReportCreate,
    db: Session = Depends(get_db)
):
    # Check whether the execution exists
    execution = db.query(Execution).filter(
        Execution.execution_id == report.execution_id
    ).first()

    if not execution:
        raise HTTPException(
            status_code=404,
            detail="Execution not found"
        )

    # Create debugging report
    new_report = DebugReport(
        execution_id=report.execution_id,
        tool=report.tool,
        error=report.error,
        explanation=report.explanation,
        suggestion=report.suggestion
    )

    db.add(new_report)
    db.commit()
    db.refresh(new_report)

    return new_report

@app.get("/api/executions/{execution_id}/debug-reports")
def get_debug_reports(
    execution_id: str,
    db: Session = Depends(get_db)
):
    execution = db.query(Execution).filter(
        Execution.execution_id == execution_id
    ).first()

    if not execution:
        raise HTTPException(
            status_code=404,
            detail="Execution not found"
        )

    reports = db.query(DebugReport).filter(
        DebugReport.execution_id == execution_id
    ).order_by(DebugReport.id.asc()).all()

    return [
        {
            "id": report.id,
            "execution_id": report.execution_id,
            "tool": report.tool,
            "error": report.error,
            "explanation": report.explanation,
            "suggestion": report.suggestion
        }
        for report in reports
    ]
