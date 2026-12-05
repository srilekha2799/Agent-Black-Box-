
from debugging.failure_detector import detect_failure


success_event = {
    "execution_id": "test-001",
    "tool": "calculator",
    "status": "success",
    "error": None
}

failure_event = {
    "execution_id": "test-002",
    "tool": "calculator",
    "status": "failed",
    "error": "division by zero"
}


print("Testing successful execution:")
print(detect_failure(success_event))

print("\nTesting failed execution:")
print(detect_failure(failure_event))
