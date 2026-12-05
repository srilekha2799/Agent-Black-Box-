
import json

from agent import create_task_record, generate_ai_response

from monitoring.backend_client import (
    create_backend_execution,
    update_backend_execution_status
)

from replay.replay_engine import replay_from_backend


def main():

    print("===== AGENTIC BLACK BOX =====")

    user_task = input("\nEnter your task: ")

    if not user_task.strip():
        print("Please enter a valid task.")
        return

    task_record = create_task_record(user_task)

    execution_id = task_record["execution_id"]

    print("\nTask received successfully!")
    print("\nExecution Details:")
    print(json.dumps(task_record, indent=4))

    try:

        # Step 1: Create execution in backend
        backend_result = create_backend_execution(
            execution_id,
            "Gemini"
        )

        print("\n[BACKEND EXECUTION CREATED]")
        print(backend_result)

        # Step 2: Run Gemini AI Agent
        print("\nAI Agent is processing your task...")

        ai_response = generate_ai_response(
            user_task,
            execution_id
        )

        # Step 3: Mark execution as completed
        update_backend_execution_status(
            execution_id,
            "completed"
        )

        print("\n===== AI RESPONSE =====")
        print(ai_response)

        print("\nExecution completed successfully!")

    except Exception as error:

        print("\nAI execution failed:", error)

        try:
            update_backend_execution_status(
                execution_id,
                "failed"
            )
            print("\nExecution marked as failed in backend.")

        except Exception as backend_error:
            print("\nCould not update backend status:", backend_error)

    # Step 4: Replay actual events from backend
    print("\n===== STARTING WORKFLOW REPLAY =====")

    replay_result = replay_from_backend(execution_id)

    print("\n===== WORKFLOW REPLAY SUMMARY =====")
    print(json.dumps(replay_result, indent=4))


if __name__ == "__main__":
    main()
