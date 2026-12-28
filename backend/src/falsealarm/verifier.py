from .db import db

async def truth(invoice_id):
    inv = await db.invoices.find_one({"_id": invoice_id})
    v = await db.vendors.find_one({"_id": inv["vendor_id"]})
    known = bool(await db.payments.find_one({"vendor_id": v["_id"], "account": inv["account"]}))
    confirmed = v["confirmed_account"] == inv["account"]
    return {"supplier_ok": v["name"] == inv["vendor_name"], "confirmed": confirmed,
            "account_known": known}

def decide(f):
    return "release" if f["supplier_ok"] and (f["account_known"] or f["confirmed"]) else "hold"

def check(claims, evidence, facts):
    facts = {**facts, "verdict": decide(facts)}
    return bool(evidence) and all(facts.get(k) == v for k, v in claims.items())