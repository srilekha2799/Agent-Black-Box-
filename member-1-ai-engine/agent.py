
import os
import uuid
from datetime import datetime, timezone
from monitoring.execution_context import current_execution_id
from dotenv import load_dotenv
from google import genai
from google.genai import types

from tools.calculator import calculator
from tools.summarizer import summarizer
from tools.tool_registry import get_available_tools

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

        return response.text

    finally:
        current_execution_id.reset(token)

