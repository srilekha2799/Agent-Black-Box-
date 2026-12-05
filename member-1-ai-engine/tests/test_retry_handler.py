
from debugging.retry_handler import should_retry


test_cases = [
    {
        "failure_detected": True,
        "error": "division by zero"
    },
    {
        "failure_detected": True,
        "error": "Text cannot be empty"
    },
    {
        "failure_detected": True,
        "error": "API timeout"
    },
    {
        "failure_detected": True,
        "error": "Connection error"
    },
    {
        "failure_detected": True,
        "error": "Unknown error"
    },
    {
        "failure_detected": False,
        "error": None
    }
]


for index, failure in enumerate(test_cases, start=1):

    print(f"\nTest Case {index}:")
    print("Error:", failure["error"])
    print("Retry:", should_retry(failure))



from debugging.retry_handler import execute_with_retry


print("\n===== TESTING ACTUAL RETRY =====")

attempt_count = 0


def temporary_operation():

    global attempt_count

    attempt_count += 1

    if attempt_count < 3:
        return {
            "success": False,
            "error": "API timeout"
        }

    return {
        "success": True,
        "result": "Operation completed successfully"
    }


result = execute_with_retry(temporary_operation)

print("\nFinal Result:")
print(result)
print("Total Attempts:", attempt_count)




print("\n===== TESTING MAXIMUM RETRY LIMIT =====")

def permanent_timeout():

    return {
        "success": False,
        "error": "API timeout"
    }


result = execute_with_retry(
    permanent_timeout,
    max_retries=2
)

print("\nFinal Result:")
print(result)





from debugging.retry_handler import execute_with_retry
from monitoring.event_logger import create_event


def test_retry_event_logging():

    execution_id = "retry-test-001"
    attempt_events = []

    attempt_count = 0

    def simulated_operation():

        nonlocal attempt_count

        attempt_count += 1

        if attempt_count == 1:

            return {
                "success": False,
                "error": "503 Service Unavailable"
            }

        return {
            "success": True,
            "result": "Operation completed successfully"
        }

    def log_attempt(attempt, result):

        event = create_event(
            execution_id=execution_id,
            agent="Gemini",
            tool="gemini_request",
            input_data="Simulated API request",
            output_data=result.get("result"),
            status="success" if result["success"] else "failed",
            error=result.get("error"),
            attempt=attempt
        )

        attempt_events.append(event)

    result = execute_with_retry(
        simulated_operation,
        max_retries=2,
        on_attempt=log_attempt
    )

    print("\n===== RETRY EVENT TEST =====")

    for event in attempt_events:
        print(event)

    print("\nFinal Result:", result)

    assert result["success"] is True
    assert result["attempts"] == 2
    assert len(attempt_events) == 2
    assert attempt_events[0]["status"] == "failed"
    assert attempt_events[0]["attempt"] == 1
    assert attempt_events[1]["status"] == "success"
    assert attempt_events[1]["attempt"] == 2

    print("\nRetry event logging test passed!")


if __name__ == "__main__":
    test_retry_event_logging()
