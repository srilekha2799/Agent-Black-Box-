
import json
from agent import create_task_record


def main():

    print("===== AGENTIC BLACK BOX =====")

    user_task = input("Enter your task: ")

    if not user_task.strip():
        print("Please enter a valid task.")
        return

    task_record = create_task_record(user_task)

    print("\nTask received successfully!")
    print("\nExecution Details:")

    print(json.dumps(task_record, indent=4))


if __name__ == "__main__":
    main()
