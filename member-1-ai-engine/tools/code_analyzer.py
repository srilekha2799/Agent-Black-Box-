
import ast
import json
import difflib
import builtins
from pathlib import Path

from monitoring.event_logger import create_event
from monitoring.execution_context import current_execution_id
from monitoring.backend_client import send_event_to_backend
from debugging.debugging_assistant import debug_execution


project_dir = Path(__file__).resolve().parent.parent
code_dir = (project_dir / "data" / "code").resolve()


def code_analyzer(file_path: str) -> dict:

    try:

        if not file_path or not file_path.strip():
            raise ValueError("Python file path cannot be empty")

        given_path = Path(file_path)

        if given_path.is_absolute():
            full_path = given_path.resolve()
        elif given_path.parent == Path("."):
            full_path = (code_dir / given_path).resolve()
        else:
            full_path = (project_dir / given_path).resolve()

        if not full_path.is_relative_to(code_dir):
            raise ValueError(
                "Access outside the approved code directory is not allowed"
            )

        if not full_path.is_file():
            raise FileNotFoundError("Python file not found")

        if full_path.suffix.lower() != ".py":
            raise ValueError("Only Python files are supported")

        source_code = full_path.read_text(encoding="utf-8")

        if not source_code.strip():
            raise ValueError("Python file is empty")

        lines = source_code.splitlines()

        total_lines = len(lines)
        blank_lines = 0
        comment_lines = 0
        code_lines = 0

        for line in lines:

            stripped_line = line.strip()

            if not stripped_line:
                blank_lines += 1

            elif stripped_line.startswith("#"):
                comment_lines += 1

            else:
                code_lines += 1

        try:
            syntax_tree = ast.parse(source_code)

            syntax_result = {
                "valid": True,
                "error": None
            }

        except SyntaxError as error:

            syntax_tree = None

            syntax_result = {
                "valid": False,
                "error": {
                    "message": error.msg,
                    "line": error.lineno,
                    "column": error.offset
                }
            }

        function_names = []
        class_names = []
        long_functions = []

        unused_imports = []
        unused_variables = []

        imported_names = []
        used_names = set()
        assigned_names = []

        function_calls = []
        possible_function_errors = []

        nodes = ast.walk(syntax_tree) if syntax_tree else []

        for node in nodes:

            if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Load):
                used_names.add(node.id)

            elif isinstance(node, ast.Import):

                for item in node.names:
                    name = item.asname or item.name.split(".")[0]
                    imported_names.append((name, node.lineno))

            elif isinstance(node, ast.ImportFrom):

                for item in node.names:
                    name = item.asname or item.name

                    if name != "*":
                        imported_names.append((name, node.lineno))

            elif isinstance(node, ast.Assign):

                for target in node.targets:
                    if isinstance(target, ast.Name):
                        assigned_names.append((target.id, node.lineno))

            elif isinstance(node, (ast.AnnAssign, ast.AugAssign)):

                if isinstance(node.target, ast.Name):
                    assigned_names.append((node.target.id, node.lineno))

            elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):

                function_names.append(node.name)

                function_length = node.end_lineno - node.lineno + 1

                if function_length > 50:

                    long_functions.append({
                        "function_name": node.name,
                        "line_count": function_length,
                        "start_line": node.lineno,
                        "end_line": node.end_lineno,
                        "suggestion": (
                            "Consider breaking this function into smaller functions"
                        )
                    })

            elif isinstance(node, ast.ClassDef):
                class_names.append(node.name)

        for name, line in imported_names:

            if name not in used_names:
                unused_imports.append({
                    "name": name,
                    "line": line
                })

        for name, line in assigned_names:

            if name not in used_names and not name.startswith("_"):
                unused_variables.append({
                    "name": name,
                    "line": line
                })

        if syntax_tree:

            for node in ast.walk(syntax_tree):

                if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):

                    function_calls.append({
                        "name": node.func.id,
                        "line": node.lineno
                    })

            defined_names = set(function_names)
            defined_names.update(class_names)

            imported_name_set = {
                name for name, line in imported_names
            }

            builtin_names = set(dir(builtins))

            for call in function_calls:

                called_name = call["name"]

                if (
                    called_name not in defined_names
                    and called_name not in imported_name_set
                    and called_name not in builtin_names
                ):

                    suggestions = difflib.get_close_matches(
                        called_name,
                        function_names,
                        n=1,
                        cutoff=0.75
                    )

                    if suggestions:

                        possible_function_errors.append({
                            "called_function": called_name,
                            "suggested_function": suggestions[0],
                            "line": call["line"]
                        })

        average_lines_per_function = (
            round(code_lines / len(function_names), 2)
            if function_names else 0
        )

        quality_issues = []
        quality_suggestions = []

        for item in unused_imports:

            quality_issues.append(
                f"Unused import: {item['name']} (line {item['line']})"
            )

            quality_suggestions.append(
                f"Remove the unused import '{item['name']}'"
            )

        for item in unused_variables:

            quality_issues.append(
                f"Unused variable: {item['name']} (line {item['line']})"
            )

            quality_suggestions.append(
                f"Remove or use the variable '{item['name']}'"
            )

        for item in long_functions:

            quality_issues.append(
                f"Long function: {item['function_name']} "
                f"({item['line_count']} lines)"
            )

            quality_suggestions.append(
                f"Break '{item['function_name']}' into smaller functions"
            )

        for item in possible_function_errors:

            quality_issues.append(
                f"Possible function name error: {item['called_function']}"
            )

            quality_suggestions.append(
                f"Did you mean '{item['suggested_function']}'?"
            )

        issue_count = len(quality_issues)

        if issue_count == 0:
            quality_status = "Good"
        elif issue_count <= 2:
            quality_status = "Needs Improvement"
        else:
            quality_status = "Poor"

        quality_report = {
            "status": quality_status,
            "total_issues": issue_count,
            "issues": quality_issues,
            "suggestions": quality_suggestions
        }

        analysis = {
            "file_name": full_path.name,
            "syntax": syntax_result,
            "function_count": len(function_names),
            "functions": function_names,
            "class_count": len(class_names),
            "classes": class_names,
            "function_calls": function_calls,
            "possible_function_errors": possible_function_errors,
            "long_functions": long_functions,
            "code_quality": {
                "unused_imports": unused_imports,
                "unused_variables": unused_variables
            },
            "quality_report": quality_report,
            "code_metrics": {
                "total_lines": total_lines,
                "code_lines": code_lines,
                "blank_lines": blank_lines,
                "comment_lines": comment_lines,
                "average_lines_per_function": average_lines_per_function
            }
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
            tool="code_analyzer",
            input_data=file_path,
            output_data=tool_result["result"],
            status="success" if tool_result["success"] else "failed",
            error=tool_result["error"]
        )

        print("\n[EXECUTION EVENT]")
        print(json.dumps(event, indent=4))

        # Send Code Analyzer event to backend
        try:
            backend_result = send_event_to_backend(event)

            print("\n[BACKEND EVENT]")
            print(backend_result)

        except Exception as error:
            print(
                "\nFailed to send Code Analyzer event to backend:",
                error
            )

        # Generate debugging report if the tool fails
        if event["status"] == "failed":

            debugging_report = debug_execution(event)

            print("\n[DEBUGGING REPORT]")
            print(json.dumps(debugging_report, indent=4))

    return tool_result
