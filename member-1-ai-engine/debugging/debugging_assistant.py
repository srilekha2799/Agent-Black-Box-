
from debugging.failure_detector import detect_failure
from debugging.error_analyzer import analyze_error

from monitoring.execution_context import current_execution_id
from monitoring.backend_client import send_debug_report_to_backend


def debug_execution(event):

    failure = detect_failure(event)

    if not failure["failure_detected"]:

        return {
            "success": True,
            "message": "Execution completed successfully.",
            "debugging": None
        }

    analysis = analyze_error(failure)

    debugging_report = {
        "success": False,
        "message": "Execution failed. Debugging analysis completed.",
        "debugging": analysis
    }

    execution_id = current_execution_id.get()

    if execution_id:

        try:
            backend_result = send_debug_report_to_backend(
                execution_id,
                analysis
            )

            print("\n[DEBUG REPORT STORED IN BACKEND]")
            print(backend_result)

        except Exception as error:
            print("\nFailed to store debugging report:", error)

    return debugging_report
