import json
from tools.code_analyzer import code_analyzer

print("\n===== CODE ANALYZER TEST =====")

result = code_analyzer("long_function.py")

print(json.dumps(result, indent=4))

if result["success"]:
    print("\nCode Analyzer test completed!")
else:
    print("\nCode Analyzer test failed!")