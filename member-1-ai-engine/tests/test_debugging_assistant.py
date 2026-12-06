
from debugging.debugging_assistant import debug_execution


failure_event = {
    "execution_id": "test-003",
    "tool": "calculator",
    "status": "failed",
    "error": "division by zero"
}

success_event = {
    "execution_id": "test-004",
    "tool": "summarizer",
    "status": "success",
    "error": None
}


print("===== FAILED EXECUTION =====")
print(debug_execution(failure_event))

print("\n===== SUCCESSFUL EXECUTION =====")
print(debug_execution(success_event))
