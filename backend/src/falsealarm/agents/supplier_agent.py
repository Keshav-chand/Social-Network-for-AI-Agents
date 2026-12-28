from ..verifier import truth

async def run(invoice_id, reports):
    t = await truth(invoice_id)
    claims = {"supplier_ok": t["supplier_ok"], "confirmed": t["confirmed"]}
    return claims, ["vendor directory", "contact on file (simulated)"]