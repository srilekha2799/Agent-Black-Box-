
from replay.replay_engine import replay_execution


events = [
    {
        "execution_id": "replay-001",
        "tool": "calculator",
        "timestamp": "2026-12-02T10:00:00+00:00",
        "input": "250 * 48",
        "output": 12000,
        "status": "success",
        "error": None
    },
    {
        "execution_id": "replay-001",
        "tool": "summarizer",
        "timestamp": "2026-12-02T10:00:02+00:00",
        "input": "AI is transforming industries.",
        "output": "AI is transforming industries.",
        "status": "success",
        "error": None
    },
    {
        "execution_id": "replay-001",
        "tool": "text_analyzer",
        "timestamp": "2026-12-02T10:00:04+00:00",
        "input": "",
        "output": None,
        "status": "failed",
        "error": "Text cannot be empty"
    }
]


result = replay_execution(events, "replay-001")

print("\n===== REPLAY SUMMARY =====")
print("Success:", result["success"])
print("Total Events:", result["total_events"])
print("Message:", result["message"])



print("\n===== EMPTY REPLAY TEST =====")

empty_result = replay_execution([], "replay-001")

print("Success:", empty_result["success"])
print("Message:", empty_result["message"])
print("Replayed Events:", empty_result["replayed_events"])



print("\n===== INVALID EVENT TEST =====")

invalid_events = [
    {
        "execution_id": "replay-002",
        "tool": "calculator",
        "input": "100 * 5",
        "output": 500,
        "status": "success",
        "error": None
    }
]

invalid_result = replay_execution(invalid_events, "replay-002")

print("Success:", invalid_result["success"])
print("Message:", invalid_result["message"])
print("Replayed Events:", invalid_result["replayed_events"])






print("\n===== EXECUTION ID FILTER TEST =====")

mixed_events = events + [
    {
        "execution_id": "replay-999",
        "tool": "calculator",
        "timestamp": "2026-12-02T10:00:01+00:00",
        "input": "50 * 50",
        "output": 2500,
        "status": "success",
        "error": None
    }
]

filter_result = replay_execution(mixed_events, "replay-001")

print("Success:", filter_result["success"])
print("Total Events:", filter_result["total_events"])
print("Execution IDs:", [
    event["execution_id"]
    for event in filter_result["replayed_events"]
])



print("\n===== INVALID TIMESTAMP TEST =====")

invalid_timestamp_events = [
    {
        "execution_id": "replay-003",
        "tool": "calculator",
        "timestamp": "not-a-timestamp",
        "input": "10 * 5",
        "output": 50,
        "status": "success",
        "error": None
    }
]

timestamp_result = replay_execution(
    invalid_timestamp_events,
    "replay-003"
)

print("Success:", timestamp_result["success"])
print("Message:", timestamp_result["message"])




print("\n===== OUT OF ORDER REPLAY TEST =====")

out_of_order_events = [
    events[2],
    events[0],
    events[1]
]

order_result = replay_execution(
    out_of_order_events,
    "replay-001"
)

print("\nReplayed Tool Order:", [
    event["tool"]
    for event in order_result["replayed_events"]
])
