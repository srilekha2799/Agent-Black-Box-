import os
from dotenv import load_dotenv
from google import genai

load_dotenv(override=True)

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

try:
    print("Connecting to Gemini...", flush=True)

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents="Explain what an AI agent is in two simple sentences."
    )

    print("\nGemini Response:")
    print(response.text)

except Exception as error:
    print("\nGemini Error:", error)