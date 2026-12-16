
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.database import check_db_connection, create_tables, get_db
from app.models import Execution, Event, DebugReport
from app.schemas import (
    ExecutionCreate,
    ExecutionResponse,
    EventCreate,
    DebugReportCreate,
    DebugReportResponse
)
from app.ai_engine_client import analyze_execution


# --------------------------------------------------
# APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="Agentic Black Box",
    description="AI Agent Observability Platform",
    version="1.0.0"
)


# --------------------------------------------------
# CORS CONFIGURATION
# --------------------------------------------------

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


# --------------------------------------------------
# STARTUP
# --------------------------------------------------

@app.on_event("startup")
def startup():
    create_tables()


# --------------------------------------------------
# HOME
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to Agentic Black Box!",
        "status": "Backend is running"
    }


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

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


# --------------------------------------------------
# 1. CREATE EXECUTION
# --------------------------------------------------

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


# --------------------------------------------------
# 2. CREATE EVENT
# --------------------------------------------------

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


# --------------------------------------------------
# 3. GET ALL EXECUTIONS
# --------------------------------------------------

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


# --------------------------------------------------
# 4. GET EXECUTION DETAILS
# --------------------------------------------------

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


# --------------------------------------------------
# 5. GET EXECUTION EVENTS
# --------------------------------------------------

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


# --------------------------------------------------
# 6. UPDATE EXECUTION STATUS
# --------------------------------------------------

@app.patch("/api/executions/{execution_id}/status")
def update_execution_status(
    execution_id: str,
    status: str,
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

    allowed_statuses = [
        "running",
        "completed",
        "failed"
    ]

    if status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid status. Use running, completed, or failed."
        )

    execution.status = status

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


# --------------------------------------------------
# 7. CREATE DEBUG REPORT
# --------------------------------------------------

@app.post(
    "/api/debug-reports",
    response_model=DebugReportResponse,
    status_code=201
)
def create_debug_report(
    report: DebugReportCreate,
    db: Session = Depends(get_db)
):
    execution = db.query(Execution).filter(
        Execution.execution_id == report.execution_id
    ).first()

    if not execution:
        raise HTTPException(
            status_code=404,
            detail="Execution not found"
        )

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


# --------------------------------------------------
# 8. GET DEBUG REPORTS
# --------------------------------------------------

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
    ).order_by(
        DebugReport.id.asc()
    ).all()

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


# --------------------------------------------------
# 9. ANALYZE EXECUTION USING AI ENGINE
# --------------------------------------------------

@app.post("/api/executions/{execution_id}/analyze")
def analyze_execution_failure(
    execution_id: str,
    db: Session = Depends(get_db)
):
    # 1. Find execution

    execution = db.query(Execution).filter(
        Execution.execution_id == execution_id
    ).first()

    if not execution:
        raise HTTPException(
            status_code=404,
            detail="Execution not found"
        )

    # 2. Fetch events chronologically

    events = db.query(Event).filter(
        Event.execution_id == execution_id
    ).order_by(
        Event.timestamp.asc(),
        Event.id.asc()
    ).all()

    # 3. Check actual failure evidence

    failed_events = [
        event for event in events
        if (
            event.status.lower() == "failed"
            or bool(event.error and event.error.strip())
        )
    ]

    if execution.status.lower() != "failed" and not failed_events:
        raise HTTPException(
            status_code=400,
            detail="No failure evidence found for this execution."
        )

    # 4. Prepare execution data for AI Engine

    execution_data = {
        "execution_id": execution.execution_id,
        "agent": execution.agent,
        "status": execution.status,
        "events": [
            {
                "tool": event.tool,
                "status": event.status,
                "error": event.error,
                "attempt": event.attempt,
                "input": event.input_data,
                "output": event.output_data,
                "timestamp": (
                    event.timestamp.isoformat()
                    if event.timestamp else None
                )
            }
            for event in events
        ]
    }

    # 5. Request AI analysis

    try:
        result = analyze_execution(execution_data)

    except RuntimeError as error:
        raise HTTPException(
            status_code=502,
            detail=str(error)
        )

    # 6. Validate AI Engine response

    issues = result["issues"]

    if not issues:
        return {
            "execution_id": execution_id,
            "message": "AI Engine found no reportable issues.",
            "reports": []
        }

    if len(issues) > 50:
        raise HTTPException(
            status_code=502,
            detail="AI Engine returned too many issues."
        )

    required_fields = [
        "tool",
        "error",
        "severity",
        "root_cause",
        "explanation",
        "suggestion"
    ]

    validated_issues = []

    for issue in issues:

        if not isinstance(issue, dict):
            raise HTTPException(
                status_code=502,
                detail="AI Engine returned an invalid issue."
            )

        for field in required_fields:
            value = issue.get(field)

            if not isinstance(value, str) or not value.strip():
                raise HTTPException(
                    status_code=502,
                    detail=f"AI Engine returned an invalid issue field: {field}"
                )

        validated_issues.append(issue)

    # 7. Save all reports in one database transaction

    saved_reports = []

    try:
        for issue in validated_issues:

            report = DebugReport(
                execution_id=execution_id,
                tool=issue["tool"],
                error=issue["error"],
                explanation=(
                    f"Severity: {issue['severity']}\n\n"
                    f"Root Cause: {issue['root_cause']}\n\n"
                    f"{issue['explanation']}"
                ),
                suggestion=issue["suggestion"]
            )

            db.add(report)
            saved_reports.append(report)

        db.commit()

        for report in saved_reports:
            db.refresh(report)

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to save debugging reports."
        )

    # 8. Return saved reports

    return {
        "execution_id": execution_id,
        "message": "AI debugging analysis completed successfully.",
        "reports": [
            {
                "id": report.id,
                "execution_id": report.execution_id,
                "tool": report.tool,
                "error": report.error,
                "explanation": report.explanation,
                "suggestion": report.suggestion
            }
            for report in saved_reports
        ]
    }
