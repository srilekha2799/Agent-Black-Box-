
import json

from monitoring.event_logger import create_event
from monitoring.execution_context import current_execution_id
from monitoring.backend_client import send_event_to_backend
from debugging.debugging_assistant import debug_execution


def text_analyzer(text: str) -> dict:

    try:
        if not text or not text.strip():
            raise ValueError("Text cannot be empty")

        words = text.split()
        sentences = [
            sentence.strip()
            for sentence in text.split(".")
            if sentence.strip()
        ]

        word_count = len(words)
        character_count = len(text)
        sentence_count = len(sentences)

        average_word_length = (
            round(sum(len(word) for word in words) / word_count, 2)
            if word_count > 0 else 0
        )

        tool_result = {
            "success": True,
            "word_count": word_count,
            "character_count": character_count,
            "sentence_count": sentence_count,
            "average_word_length": average_word_length,
            "error": None
        }

    except Exception as error:
        tool_result = {
            "success": False,
            "word_count": None,
            "character_count": None,
            "sentence_count": None,
            "average_word_length": None,
            "error": str(error)
        }

    execution_id = current_execution_id.get()

    if execution_id:
        event = create_event(
            execution_id=execution_id,
            agent="Gemini",
            tool="text_analyzer",
            input_data=text,
            output_data=tool_result,
            status="success" if tool_result["success"] else "failed",
            error=tool_result["error"]
        )

        print("\n[EXECUTION EVENT]")
        print(json.dumps(event, indent=4))

        # Send text analyzer event to backend
        try:
            backend_result = send_event_to_backend(event)

            print("\n[BACKEND EVENT]")
            print(backend_result)

        except Exception as error:
            print("\nFailed to send text analyzer event to backend:", error)

        # Generate debugging report if analysis fails
        if event["status"] == "failed":

            debugging_report = debug_execution(event)

            print("\n[DEBUGGING REPORT]")
            print(json.dumps(debugging_report, indent=4))

    return tool_result
