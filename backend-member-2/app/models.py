
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship

from app.database import Base


class Execution(Base):
    __tablename__ = "executions"

    execution_id = Column(String(36), primary_key=True)
    agent = Column(String(100), nullable=False)
    status = Column(String(30), default="running")
    started_at = Column(DateTime(timezone=True))
    completed_at = Column(DateTime(timezone=True), nullable=True)

    events = relationship(
        "Event",
        back_populates="execution",
        cascade="all, delete-orphan"
    )


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)

    execution_id = Column(
        String(36),
        ForeignKey("executions.execution_id"),
        nullable=False
    )

    agent = Column(String(100), nullable=False)
    tool = Column(String(100), nullable=False)
    timestamp = Column(DateTime(timezone=True), nullable=False)

    input_data = Column(JSON, nullable=True)
    output_data = Column(JSON, nullable=True)

    status = Column(String(30), nullable=False)
    error = Column(Text, nullable=True)
    attempt = Column(Integer, default=1, nullable=False)

    execution = relationship("Execution", back_populates="events")

class DebugReport(Base):
    __tablename__ = "debug_reports"

    id = Column(Integer, primary_key=True, index=True)

    execution_id = Column(
        String(36),
        ForeignKey("executions.execution_id"),
        nullable=False
    )

    tool = Column(String(100), nullable=False)
    error = Column(Text, nullable=False)
    explanation = Column(Text, nullable=False)
    suggestion = Column(Text, nullable=False)
