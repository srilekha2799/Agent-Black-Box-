
def analyze_error(failure):

    error_message = failure["error"]
    tool_name = failure["tool"]

    if "division by zero" in error_message.lower():

        explanation = "The calculator attempted to divide a number by zero."

        suggestion = "Use a non-zero number as the divisor."

    elif "invalid mathematical expression" in error_message.lower():

        explanation = "The calculator received an invalid mathematical expression."

        suggestion = "Check the expression and use valid mathematical operators."

    elif "text cannot be empty" in error_message.lower():

        explanation = "The text tool received empty input."

        suggestion = "Provide some text before executing the tool."

    else:

        explanation = "An unexpected error occurred during tool execution."

        suggestion = "Review the error message and check the tool input."

    return {
        "tool": tool_name,
        "error": error_message,
        "explanation": explanation,
        "suggestion": suggestion
    }
