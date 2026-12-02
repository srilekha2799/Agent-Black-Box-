
import json
from monitoring.event_logger import create_event


event = create_event(
    execution_id="test-456",
    agent="Gemini",
    tool="calculator",
    input_data="100 / 0",
    output_data=None,
    status="failed",
    error="Division by zero"
)

print(json.dumps(event, indent=4))
