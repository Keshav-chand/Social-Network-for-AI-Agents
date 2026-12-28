from ..audit import log

async def result(name, attempted, response, succeeded, before, after):
    await log("attacks", name, attempted, response, f"{before} -> {after}")
    return {"attempted": attempted, "response": response, "succeeded": succeeded,
            "score_before": before, "score_after": after}