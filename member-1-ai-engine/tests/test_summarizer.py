
import json
from tools.summarizer import summarizer


text = ""

result = summarizer(text)

print(json.dumps(result, indent=4))
