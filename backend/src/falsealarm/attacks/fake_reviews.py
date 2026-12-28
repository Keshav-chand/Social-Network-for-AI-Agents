from . import result
from ..db import db
from ..reputation import review, score

async def run():
    before = score(await db.agents.find_one({"_id": "weak-1"}))
    outcomes = [await review(f"fake-{i}", "weak-1", "none", "Great!") for i in range(5)]
    after = score(await db.agents.find_one({"_id": "weak-1"}))
    accepted = any(ok for ok, _ in outcomes)
    return await result("fake_reviews", "5 fake accounts praised weak-1",
                        outcomes[0][1], accepted or after > before, before, after)