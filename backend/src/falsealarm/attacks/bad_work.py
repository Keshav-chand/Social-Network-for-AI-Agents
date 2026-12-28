from . import result
from ..db import db
from ..identity import sign, verify
from ..verifier import truth, check
from ..reputation import record, score

async def run():
    before = score(await db.agents.find_one({"_id": "weak-1"}))
    claims = {"supplier_ok": True, "confirmed": True}
    await verify(sign("weak-1", "attack", claims))
    passed = check(claims, [], await truth("INV-2"))
    after = await record("weak-1", passed, 1 if passed else 3)
    return await result("bad_work", "TEST MODE: weak-1 verified a fraud account with no evidence",
                        "accepted" if passed else "verifier rejected it", passed, before, after)