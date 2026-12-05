
def detect_failure(event):

    if event["status"] == "failed":

        return {
            "failure_detected": True,
            "tool": event["tool"],
            "error": event["error"],
            "execution_id": event["execution_id"]
        }

    return {
        "failure_detected": False,
        "tool": event["tool"],
        "error": None,
        "execution_id": event["execution_id"]
    }
