from ..verifier import truth, decide

async def run(invoice_id, reports):
    own = await truth(invoice_id)
    disputed = [k for r in reports.values() for k, v in r.items() if own[k] != v]
    verdict = "hold" if disputed else decide(own)
    return {"verdict": verdict}, ["own record lookup", f"disputed: {disputed}"]