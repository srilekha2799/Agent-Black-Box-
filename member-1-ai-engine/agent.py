
from datetime import datetime, timezone
import uuid


def create_task_record(user_task):

    task_record = {
        "execution_id": str(uuid.uuid4()),
        "task": user_task,
        "status": "accepted",
        "created_at": datetime.now(timezone.utc).isoformat()
    }

    return task_record
