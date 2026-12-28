from .db import db
from .audit import log

async def decide_task(task_id, decision):
    status = "released" if decision == "release" else "rejected"
    if await db.control.find_one({"_id": "stop_all"}):
        return False
    r = await db.tasks.update_one({"_id": task_id, "status": "awaiting_approval"},
                                  {"$set": {"status": status}})
    if r.modified_count:
        await log(task_id, "human", status, "human decision")
    return bool(r.modified_count)

async def set_agent(agent_id, status):
    await db.agents.update_one({"_id": agent_id}, {"$set": {"status": status}})
    await log("control", "human", f"{agent_id} set to {status}", "manual action")

async def stop_all():
    await db.control.replace_one({"_id": "stop_all"}, {"_id": "stop_all"}, upsert=True)
    await log("control", "human", "stop all", "emergency stop")