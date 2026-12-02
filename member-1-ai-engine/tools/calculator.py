def calculator(expression: str) -> dict:

    print(f"[TOOL EXECUTED] Calculator received: {expression}", flush=True)

    try:
        allowed_chars = "0123456789+-*/(). "

        if not expression or any(char not in allowed_chars for char in expression):
            return {
                "success": False,
                "result": None,
                "error": "Invalid mathematical expression"
            }

        result = eval(expression, {"__builtins__": {}}, {})

        if not isinstance(result, (int, float)):
            raise ValueError("Invalid result")

        return {
            "success": True,
            "result": result,
            "error": None
        }

    except Exception as error:
        return {
            "success": False,
            "result": None,
            "error": str(error)
        }