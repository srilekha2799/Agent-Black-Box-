
import json

from tools.csv_analyzer import csv_analyzer


print("\n===== CSV ANALYZER TEST =====")

result = csv_analyzer("sales.csv")

print(json.dumps(result, indent=4))

if result["success"]:
    print("\nCSV Analyzer test passed!")
else:
    print("\nCSV Analyzer test failed!")
