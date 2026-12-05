
from datetime import datetime

from monitoring.backend_client import fetch_execution_events


def validate_events(events):

    required_fields = [
        "execution_id",
        "tool",
        "timestamp",
        "input",
        "output",
        "status",
        "error"
    ]

    for index, event in enumerate(events, start=1):

        if not isinstance(event, dict):
            return False, f"Event {index} is not a valid dictionary."

        for field in required_fields:

            if field not in event:
                return False, f"Event {index} is missing '{field}'."

        try:
            datetime.fromisoformat(event["timestamp"])

        except (ValueError, TypeError):
            return False, f"Event {index} has an invalid timestamp."

    return True, "All events are valid."


def replay_execution(events, execution_id):

    events = [
        event for event in events
        if isinstance(event, dict)
        and event.get("execution_id") == execution_id
    ]

    if not events:
        return {
            "success": False,
            "message": "No events found for the requested execution ID.",
            "replayed_events": []
        }

    is_valid, message = validate_events(events)

    if not is_valid:
        return {
            "success": False,
            "message": message,
            "replayed_events": []
        }

    sorted_events = sorted(
        events,
        key=lambda event: datetime.fromisoformat(event["timestamp"])
    )

    replayed_events = []

    print("\n===== WORKFLOW REPLAY =====")

    for index, event in enumerate(sorted_events, start=1):

        replayed_event = {
            "step": index,
            "execution_id": event["execution_id"],
            "tool": event["tool"],
            "input": event["input"],
            "output": event["output"],
            "status": event["status"],
            "error": event["error"],
            "timestamp": event["timestamp"]
        }

        replayed_events.append(replayed_event)

        print(f"\nStep {index}: {event['tool']}")
        print("Status:", event["status"])
        print("Input:", event["input"])
        print("Output:", event["output"])

        if event["error"]:
            print("Error:", event["error"])

    return {
        "success": True,
        "message": "Workflow replay completed.",
        "total_events": len(replayed_events),
        "replayed_events": replayed_events
    }


# NEW: Fetch real events from PostgreSQL and replay them
def replay_from_backend(execution_id):

    print("\nFetching execution events from backend...")

    try:
        events = fetch_execution_events(execution_id)

        return replay_execution(events, execution_id)

    except Exception as error:

        return {
            "success": False,
            "message": f"Backend event retrieval failed: {str(error)}",
            "replayed_events": []
        }
