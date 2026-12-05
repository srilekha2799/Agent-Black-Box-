
import json

from tools.document_analyzer import document_analyzer


print("\n===== DOCUMENT ANALYZER TEST =====")

result = document_analyzer("sample.pdf")

print(json.dumps(result, indent=4))

if result["success"]:
    print("\nDocument Analyzer test passed!")
else:
    print("\nDocument Analyzer test failed!")
