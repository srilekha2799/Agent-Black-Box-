
from debugging.error_analyzer import analyze_error


failure = {
    "failure_detected": True,
    "tool": "calculator",
    "error": "division by zero",
    "execution_id": "test-002"
}

result = analyze_error(failure)

print("===== ERROR ANALYSIS =====")
print("Tool:", result["tool"])
print("Error:", result["error"])
print("Explanation:", result["explanation"])
print("Suggested Fix:", result["suggestion"])
