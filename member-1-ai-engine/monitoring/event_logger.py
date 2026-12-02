
from datetime import datetime, timezone


def create_event(
    execution_id,
    agent,
    tool,
    input_data,
    output_data,
    status,
    error=None,
    attempt=None
):

    event = {
        "execution_id": execution_id,
        "agent": agent,
        "tool": tool,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "input": input_data,
        "output": output_data,
        "status": status,
        "error": error,
        "attempt": attempt
    }

    return event
