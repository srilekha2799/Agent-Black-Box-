
import json

from monitoring.event_logger import create_event
from monitoring.execution_context import current_execution_id
from debugging.debugging_assistant import debug_execution

def summarizer(text: str) -> dict:

    try:
        if not text or not text.strip():
            raise ValueError("Text cannot be empty")

        sentences = text.split(".")

        summary = ". ".join(
            sentence.strip()
            for sentence in sentences[:2]
            if sentence.strip()
        )

        if summary and not summary.endswith("."):
            summary += "."

        tool_result = {
            "success": True,
            "summary": summary,
            "error": None
        }

    except Exception as error:
        tool_result = {
            "success": False,
            "summary": None,
            "error": str(error)
        }

    execution_id = current_execution_id.get()

    if execution_id:
        event = create_event(
            execution_id=execution_id,
            agent="Gemini",
            tool="summarizer",
            input_data=text,
            output_data=tool_result["summary"],
            status="success" if tool_result["success"] else "failed",
            error=tool_result["error"]
        )

        print("\n[EXECUTION EVENT]")
        print(json.dumps(event, indent=4))
        if event["status"] == "failed":

            debugging_report = debug_execution(event)

            print("\n[DEBUGGING REPORT]")
            print(json.dumps(debugging_report, indent=4))
    return tool_result
