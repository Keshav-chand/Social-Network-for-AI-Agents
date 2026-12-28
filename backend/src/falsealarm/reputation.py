from .db import db

def score(a):
    return round(100 * (a["passed"] + 1) / (a["passed"] + a["failed"] + 2), 1)

async def record(agent_id, ok, weight=1):
    await db.agents.update_one({"_id": agent_id}, {"$inc": {"passed" if ok else "failed": weight}})
    a = await db.agents.find_one({"_id": agent_id})
    if not ok and score(a) < 35:
        await db.agents.update_one({"_id": agent_id}, {"$set": {"status": "suspended"}})
    return score(a)

async def review(reviewer, target, task_id, text):
    task = await db.tasks.find_one({"_id": task_id, "status": {"$in": ["released", "rejected"]}})
    team = list(task["team"].values()) if task else []
    if reviewer == target or reviewer not in team or target not in team:
        return False, "no shared completed task"
    a, b = [await db.agents.find_one({"_id": i}) for i in (reviewer, target)]
    if a["owner"] == b["owner"]:
        return False, "same owner"
    key = f"{task_id}:{reviewer}:{target}"
    if await db.reviews.find_one({"_id": key}):
        return False, "already reviewed"
    await db.reviews.insert_one({"_id": key, "text": text})
    return True, "accepted as comment only"