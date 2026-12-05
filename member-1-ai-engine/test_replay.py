
from replay.replay_engine import replay_from_backend

execution_id = "a1361bc6-14e0-430a-b976-a523b39582eb"

print("===== TESTING WORKFLOW REPLAY =====")

result = replay_from_backend(execution_id)

print("\n===== REPLAY RESULT =====")

print(result)
