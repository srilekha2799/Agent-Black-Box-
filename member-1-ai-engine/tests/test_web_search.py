
import json

from tools.web_search import web_search


print("\n===== WEB SEARCH TEST =====")

result = web_search("Latest developments in artificial intelligence")

print(json.dumps(result, indent=4))

if result["success"]:
    print("\nWeb Search test passed!")
else:
    print("\nWeb Search test failed!")
