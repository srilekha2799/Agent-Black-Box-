
from debugging.failure_detector import detect_failure
from debugging.error_analyzer import analyze_error


def debug_execution(event):

    failure = detect_failure(event)

    if not failure["failure_detected"]:

        return {
            "success": True,
            "message": "Execution completed successfully.",
            "debugging": None
        }

    analysis = analyze_error(failure)

    return {
        "success": False,
        "message": "Execution failed. Debugging analysis completed.",
        "debugging": analysis
    }
