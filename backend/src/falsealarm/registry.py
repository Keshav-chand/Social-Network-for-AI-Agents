from .db import db
from .reputation import score

async def agents():
    return [{**a, "score": score(a)} for a in await db.agents.find().to_list()]