from ..verifier import truth

async def run(invoice_id, reports):
    t = await truth(invoice_id)
    return {"account_known": t["account_known"]}, ["payment history"]