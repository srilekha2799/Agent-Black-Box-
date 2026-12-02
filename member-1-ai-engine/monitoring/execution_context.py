from contextvars import ContextVar

current_execution_id = ContextVar(
    "current_execution_id",
    default=None
)