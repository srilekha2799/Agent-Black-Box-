
import os
import requests

from dotenv import load_dotenv

load_dotenv()

AI_ENGINE_URL = os.getenv("AI_ENGINE_URL")
AI_ENGINE_API_KEY = os.getenv("AI_ENGINE_API_KEY")

ANALYZE_ENDPOINT = "/internal/analyze-execution"

def analyze_execution(execution_data):
    if not AI_ENGINE_URL:
        raise RuntimeError("AI_ENGINE_URL is not configured.")

    if not AI_ENGINE_API_KEY:
        raise RuntimeError("AI_ENGINE_API_KEY is not configured.")

    url = f"{AI_ENGINE_URL.rstrip('/')}{ANALYZE_ENDPOINT}"

    headers = {
        "X-Internal-API-Key": AI_ENGINE_API_KEY,
        "Content-Type": "application/json"
    }

    try:
        response = requests.post(
            url,
            json=execution_data,
            headers=headers,
            timeout=60
        )

        response.raise_for_status()
        result = response.json()

    except requests.RequestException as error:
        raise RuntimeError(
            f"AI Engine request failed: {error}"
        ) from error

    except ValueError as error:
        raise RuntimeError(
            "AI Engine returned invalid JSON."
        ) from error

    if not isinstance(result, dict):
        raise RuntimeError("Invalid AI Engine response.")

    if result.get("execution_id") != execution_data["execution_id"]:
        raise RuntimeError("AI Engine returned a mismatched execution ID.")

    if not isinstance(result.get("issues"), list):
        raise RuntimeError("AI Engine response must contain an issues array.")

    return result