
def should_retry(failure):

    if not failure["failure_detected"]:
        return False

    error_message = failure["error"].lower()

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

def execute_with_retry(operation, max_retries=2):

    attempts = 0

    while True:

        try:
            result = operation()

            if isinstance(result, dict) and result.get("success") is False:

                failure = {
                    "failure_detected": True,
                    "error": result.get("error") or ""
                }

                if should_retry(failure) and attempts < max_retries:
                    attempts += 1
                    print(f"Retrying operation... Attempt {attempts}")
                    continue

                result["attempts"] = attempts + 1
                return result

            return result

        except Exception as error:

            failure = {
                "failure_detected": True,
                "error": str(error)
            }

            if should_retry(failure) and attempts < max_retries:
                attempts += 1
                print(f"Retrying operation... Attempt {attempts}")
                continue

            return {
                "success": False,
                "error": str(error),
                "attempts": attempts + 1
            }
