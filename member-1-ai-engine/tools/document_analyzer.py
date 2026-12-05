
import json
from pathlib import Path

from pypdf import PdfReader

from monitoring.event_logger import create_event
from monitoring.execution_context import current_execution_id
from debugging.debugging_assistant import debug_execution


project_dir = Path(__file__).resolve().parent.parent
documents_dir = (project_dir / "data" / "documents").resolve()


def document_analyzer(file_path: str) -> dict:

    try:

        if not file_path or not file_path.strip():
            raise ValueError("Document path cannot be empty")

        given_path = Path(file_path)

        if given_path.is_absolute():
            full_path = given_path.resolve()
        elif given_path.parent == Path("."):
            full_path = (documents_dir / given_path).resolve()
        else:
            full_path = (project_dir / given_path).resolve()

        if not full_path.is_relative_to(documents_dir):
            raise ValueError("Access outside the approved documents directory is not allowed")

        if not full_path.is_file():
            raise FileNotFoundError("Document not found")

        extension = full_path.suffix.lower()

        if extension == ".txt":

            text = full_path.read_text(encoding="utf-8")
            page_count = None

        elif extension == ".pdf":

            reader = PdfReader(str(full_path))
            page_count = len(reader.pages)

            text = "\n".join(
                page.extract_text() or ""
                for page in reader.pages
            )

        else:
            raise ValueError("Only TXT and PDF documents are supported")

        if not text.strip():
            raise ValueError("No readable text found in the document")

        character_count = len(text)
        extracted_text = text[:12000]

        analysis = {
            "file_name": full_path.name,
            "file_type": extension[1:],
            "page_count": page_count,
            "character_count": character_count,
            "word_count": len(text.split()),
            "extracted_text": extracted_text,
            "truncated": character_count > 12000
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
            tool="document_analyzer",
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
