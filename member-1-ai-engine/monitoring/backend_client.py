
import requests
import uuid
from datetime import datetime, timezone

BACKEND_URL = "http://127.0.0.1:8000"


def create_backend_execution(execution_id, agent="Gemini"):
    url = f"{BACKEND_URL}/api/executions"
    data = {
        "execution_id": execution_id,
        "agent": agent
    }

    response = requests.post(url, json=data, timeout=10)
    response.raise_for_status()
    return response.json()


def send_event_to_backend(event):
    url = f"{BACKEND_URL}/api/events"

    response = requests.post(url, json=event, timeout=10)
    response.raise_for_status()

    return response.json()


def update_backend_execution_status(execution_id, status):
    allowed_statuses = ["running", "completed", "failed"]

    if status not in allowed_statuses:
        raise ValueError("Invalid execution status")

    url = f"{BACKEND_URL}/api/executions/{execution_id}/status"

    response = requests.patch(
        url,
        params={"status": status},
        timeout=10
    )

    response.raise_for_status()
    return response.json()


def send_debug_report_to_backend(execution_id, debugging_report):
    url = f"{BACKEND_URL}/api/debug-reports"

    data = {
        "execution_id": execution_id,
        "tool": debugging_report["tool"],
        "error": debugging_report["error"],
        "explanation": debugging_report["explanation"],
        "suggestion": debugging_report["suggestion"]
    }

    response = requests.post(url, json=data, timeout=10)
    response.raise_for_status()

    return response.json()


# NEW FUNCTION: Fetch real execution events for Workflow Replay
def fetch_execution_events(execution_id):
    url = f"{BACKEND_URL}/api/executions/{execution_id}/events"

    response = requests.get(url, timeout=10)
    response.raise_for_status()

    return response.json()


if __name__ == "__main__":

    print("Testing Agentic Black Box Backend...")

    execution_id = str(uuid.uuid4())

    try:
        execution_result = create_backend_execution(
            execution_id,
            "Gemini"
        )

        print("\nExecution created:")
        print(execution_result)

        event = {
            "execution_id": execution_id,
            "agent": "Gemini",
            "tool": "backend_connection_test",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "input": "Backend connection test",
            "output": "Connection successful",
            "status": "success",
            "error": None,
            "attempt": 1
        }

        event_result = send_event_to_backend(event)

        print("\nEvent stored:")
        print(event_result)

        status_result = update_backend_execution_status(
            execution_id,
            "completed"
        )

        print("\nExecution completed:")
        print(status_result)

        print("\nBackend integration test successful!")

    except requests.RequestException as error:
        print("\nBackend communication failed:")
        print(error)
