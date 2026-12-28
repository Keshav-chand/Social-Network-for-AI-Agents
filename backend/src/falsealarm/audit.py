from datetime import datetime, timezone
from .db import db

async def log(task_id, who, what, why, effect=""):
    await db.events.insert_one({"task_id": task_id, "who": who, "what": what, "why": why,
                                "effect": effect, "at": datetime.now(timezone.utc)})

async def timeline(task_id):
    return await db.events.find({"task_id": task_id}, {"_id": 0}).sort("at").to_list()