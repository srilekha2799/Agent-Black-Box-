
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
