
import json
from pathlib import Path

import pandas as pd

from monitoring.event_logger import create_event
from monitoring.execution_context import current_execution_id
from debugging.debugging_assistant import debug_execution


project_dir = Path(__file__).resolve().parent.parent
csv_dir = (project_dir / "data" / "csv").resolve()


def csv_analyzer(file_path: str) -> dict:

    try:

        if not file_path or not file_path.strip():
            raise ValueError("CSV file path cannot be empty")

        given_path = Path(file_path)

        if given_path.is_absolute():
            full_path = given_path.resolve()
        elif given_path.parent == Path("."):
            full_path = (csv_dir / given_path).resolve()
        else:
            full_path = (project_dir / given_path).resolve()

        if not full_path.is_relative_to(csv_dir):
            raise ValueError("Access outside the approved CSV directory is not allowed")

        if full_path.suffix.lower() != ".csv":
            raise ValueError("Only CSV files are supported")

        if not full_path.is_file():
            raise FileNotFoundError("CSV file not found")

        df = pd.read_csv(full_path)

        numeric_summary = {}

        for column in df.select_dtypes(include="number").columns:

            numeric_summary[column] = {
                "sum": float(df[column].sum()),
                "average": (
                    float(df[column].mean())
                    if df[column].notna().any()
                    else None
                ),
                "minimum": (
                    float(df[column].min())
                    if df[column].notna().any()
                    else None
                ),
                "maximum": (
                    float(df[column].max())
                    if df[column].notna().any()
                    else None
                )
            }

        missing_values = {
            str(column): int(count)
            for column, count in df.isnull().sum().items()
        }

        analysis = {
            "file_name": full_path.name,
            "total_rows": int(len(df)),
            "total_columns": int(len(df.columns)),
            "columns": [str(column) for column in df.columns],
            "numeric_summary": numeric_summary,
            "missing_values": missing_values,
            "duplicate_rows": int(df.duplicated().sum())
        }

        tool_result = {
            "success": True,
            "result": analysis,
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
            tool="csv_analyzer",
            input_data=file_path,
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
