
import os
import uuid
import json

from datetime import datetime, timezone

from dotenv import load_dotenv
from google import genai
from google.genai import types

from monitoring.event_logger import create_event
from monitoring.backend_client import send_event_to_backend
from monitoring.execution_context import current_execution_id
from tools.tool_registry import get_available_tools
from debugging.retry_handler import execute_with_retry


load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("Gemini API key not found in .env file")

client = genai.Client(api_key=api_key)


def create_task_record(user_task):

    task_record = {
        "execution_id": str(uuid.uuid4()),
        "task": user_task,
        "status": "accepted",
        "created_at": datetime.now(timezone.utc).isoformat()
    }

    return task_record


def generate_ai_response(user_task, execution_id):

    token = current_execution_id.set(execution_id)

    try:

        def log_attempt(attempt, result):

            success = result.get("success", False)
            response = result.get("response")

            event = create_event(
                execution_id=execution_id,
                agent="Gemini",
                tool="gemini_request",
                input_data=user_task,
                output_data=(
                    response.text if success and response else None
                ),
                status="success" if success else "failed",
                error=result.get("error"),
                attempt=attempt
            )

            print("\n[GEMINI API EVENT]")
            print(json.dumps(event, indent=4))

            try:
                backend_result = send_event_to_backend(event)

                print("\n[BACKEND EVENT]")
                print(backend_result)

            except Exception as error:
                print("\nFailed to send event to backend:", error)

        def send_gemini_request():

            chat = client.chats.create(
                model="gemini-3.5-flash-lite",
                config=types.GenerateContentConfig(
                    tools=get_available_tools(),
                    tool_config=types.ToolConfig(
                        function_calling_config=types.FunctionCallingConfig(
                            mode="AUTO"
                        )
                    )
                )
            )

            response = chat.send_message(user_task)

            return {
                "success": True,
                "response": response
            }

        result = execute_with_retry(
            send_gemini_request,
            max_retries=2,
            on_attempt=log_attempt
        )

        if not result["success"]:

            raise RuntimeError(
                f"Gemini request failed after "
                f"{result['attempts']} attempts: "
                f"{result['error']}"
            )

        print("\nGemini API Attempts:", result["attempts"])

        return result["response"].text

    finally:

        current_execution_id.reset(token)
