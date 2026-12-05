
import json

from ddgs import DDGS

from monitoring.event_logger import create_event
from monitoring.execution_context import current_execution_id
from debugging.debugging_assistant import debug_execution


def web_search(query: str) -> dict:

    try:

        if not query or not query.strip():
            raise ValueError("Search query cannot be empty")

        search_results = DDGS().text(
            query,
            max_results=5
        )

        results = []

        for item in search_results:

            results.append({
                "title": item.get("title"),
                "url": item.get("href"),
                "description": item.get("body")
            })

        if not results:
            raise ValueError("No search results found")

        tool_result = {
            "success": True,
            "result": {
                "query": query,
                "total_results": len(results),
                "results": results
            },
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
            tool="web_search",
            input_data=query,
            output_data=tool_result["result"],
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
