
import uuid

from debugging.retry_handler import execute_with_retry

from monitoring.event_logger import create_event

from monitoring.backend_client import (
    create_backend_execution,
    send_event_to_backend,
    update_backend_execution_status
)


execution_id = str(uuid.uuid4())

create_backend_execution(execution_id, "Gemini")

attempt_count = 0


def simulated_operation():

    global attempt_count
    attempt_count += 1

    if attempt_count <= 2:
        return {
            "success": False,
            "error": "timeout"
        }

    return {
        "success": True,
        "response": "Operation completed successfully",
        "error": None
    }


def log_attempt(attempt, result):

    event = create_event(
        execution_id=execution_id,
        agent="Gemini",
        tool="retry_test",
        input_data="Simulated retry test",
        output_data=result.get("response"),
        status="success" if result["success"] else "failed",
        error=result.get("error"),
        attempt=attempt
    )

    print("\n[RETRY EVENT]")
    print(event)

    backend_result = send_event_to_backend(event)

    print("[BACKEND EVENT]")
    print(backend_result)


try:

    result = execute_with_retry(
        simulated_operation,
        max_retries=2,
        on_attempt=log_attempt
    )

    update_backend_execution_status(execution_id, "completed")

    print("\nFinal Result:")
    print(result)

    print("\nExecution ID:", execution_id)

except Exception as error:

    print("Retry test failed:", error)

    update_backend_execution_status(execution_id, "failed")
