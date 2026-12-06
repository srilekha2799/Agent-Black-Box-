
import json

from monitoring.event_logger import create_event
from monitoring.execution_context import current_execution_id
from monitoring.backend_client import send_event_to_backend
from debugging.debugging_assistant import debug_execution


def calculator(expression: str) -> dict:

    try:
        allowed_chars = "0123456789+-*/(). "

        if not expression or any(char not in allowed_chars for char in expression):
            raise ValueError("Invalid mathematical expression")

        result = eval(expression, {"__builtins__": {}}, {})

        if not isinstance(result, (int, float)):
            raise ValueError("Invalid result")

        tool_result = {
            "success": True,
            "result": result,
            "error": None
        }

    except Exception as error:
        tool_result = {
            "success": False,
            "result": None,
            "error": str(error)
        }

    execution_id = current_execution_id.get()

    if execution_id:
        event = create_event(
            execution_id=execution_id,
            agent="Gemini",
            tool="calculator",
            input_data=expression,
            output_data=tool_result["result"],
            status="success" if tool_result["success"] else "failed",
            error=tool_result["error"]
        )

        print("\n[EXECUTION EVENT]")
        print(json.dumps(event, indent=4))

        # Send calculator event to backend
        try:
            backend_result = send_event_to_backend(event)

            print("\n[BACKEND EVENT]")
            print(backend_result)

        except Exception as error:
            print("\nFailed to send calculator event to backend:", error)

        # Generate debugging report if calculation fails
        if event["status"] == "failed":

            debugging_report = debug_execution(event)

            print("\n[DEBUGGING REPORT]")
            print(json.dumps(debugging_report, indent=4))

    return tool_result
 