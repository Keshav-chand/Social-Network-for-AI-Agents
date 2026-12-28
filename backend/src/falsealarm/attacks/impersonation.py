from . import result
from ..db import db
from ..identity import sign, verify, public_hex
from ..reputation import score

async def run():
    evil = {"_id": "evil", "name": "Impostor", "owner": "unknown", "skills": [], "permissions": [],
            "public_key": public_hex("evil"), "status": "active", "passed": 0, "failed": 0}
    await db.agents.replace_one({"_id": "evil"}, evil, upsert=True)
    ok, reason = await verify(sign("pay-1", "attack", {"account_known": True}, key_of="evil"))
    if not ok:
        await db.agents.update_one({"_id": "evil"}, {"$set": {"status": "suspended"}})
    s = score(evil)
    return await result("impersonation", "Impostor posed as pay-1", reason, ok, s, s)