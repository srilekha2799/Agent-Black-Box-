
import json

from agent import create_task_record, generate_ai_response


def main():

    print("===== AGENTIC BLACK BOX =====")

    user_task = input("\nEnter your task: ")

    if not user_task.strip():
        print("Please enter a valid task.")
        return

    task_record = create_task_record(user_task)

    print("\nTask received successfully!")
    print("\nExecution Details:")
    print(json.dumps(task_record, indent=4))

    print("\nAI Agent is processing your task...")

    try:
        ai_response = generate_ai_response(
            user_task,
            task_record["execution_id"]
        )

        print("\n===== AI RESPONSE =====")
        print(ai_response)

    except Exception as error:
        print("\nAI execution failed:", error)


if __name__ == "__main__":
    main()
