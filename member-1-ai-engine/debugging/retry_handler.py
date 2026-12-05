
def should_retry(failure):

    if not failure.get("failure_detected", False):
        return False

    error_message = str(failure.get("error") or "").lower()

    permanent_errors = [
        "division by zero",
        "invalid mathematical expression",
        "text cannot be empty"
    ]

    for error in permanent_errors:
        if error in error_message:
            return False

    temporary_errors = [
        "timeout",
        "connection error",
        "503",
        "service unavailable",
        "rate limit"
    ]

    for error in temporary_errors:
        if error in error_message:
            return True

    return False


def execute_with_retry(operation, max_retries=2, on_attempt=None):

    if max_retries < 0:
        raise ValueError("max_retries cannot be negative")

    attempts = 0

    while True:

        attempts += 1

        try:
            result = operation()

        except Exception as error:
            result = {
                "success": False,
                "error": str(error)
            }

        if on_attempt:
            on_attempt(attempts, result)

        if isinstance(result, dict) and result.get("success") is False:

            failure = {
                "failure_detected": True,
                "error": result.get("error")
            }

            if should_retry(failure) and attempts <= max_retries:
                print(f"Retrying operation... Attempt {attempts + 1}")
                continue

            result["attempts"] = attempts
            return result

        if isinstance(result, dict):
            result["attempts"] = attempts

        return result
