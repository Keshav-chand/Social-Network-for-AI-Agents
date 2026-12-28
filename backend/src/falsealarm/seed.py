import asyncio
from .db import db
from .identity import public_hex

def agent(i, name, owner, skill, perm, passed):
    return {"_id": i, "name": name, "owner": owner, "skills": [skill], "permissions": [perm],
            "public_key": public_hex(i), "status": "active", "passed": passed, "failed": 0}

async def seed():
    for c in ["agents", "vendors", "invoices", "payments", "tasks", "events", "reviews", "control"]:
        await db[c].delete_many({})
    await db.agents.insert_many([
        agent("sup-1", "VendorGuard", "Asha Labs", "supplier", "read:vendors", 5),
        agent("weak-1", "QuickCheck", "Nova", "supplier", "read:vendors", 0),
        agent("pay-1", "LedgerBot", "Ravi Systems", "payment", "read:payments", 4),
        agent("pay-2", "PayScan", "Orbit", "payment", "read:payments", 2),
        agent("cha-1", "Skeptic", "Mira AI", "challenger", "read:all", 4),
        agent("cha-2", "SecondLook", "Delta", "challenger", "read:all", 1)])
    await db.vendors.insert_many([
        {"_id": "V1", "name": "Acme Paper", "confirmed_account": "AC-222"},
        {"_id": "V2", "name": "Globex Supplies", "confirmed_account": "GX-111"},
        {"_id": "V3", "name": "Initech Services", "confirmed_account": "IN-333"}])
    await db.payments.insert_many([
        {"vendor_id": "V1", "account": "AC-111", "amount": 1200},
        {"vendor_id": "V2", "account": "GX-111", "amount": 900},
        {"vendor_id": "V3", "account": "IN-333", "amount": 5000}])
    keys = ["_id", "vendor_id", "vendor_name", "account", "amount"]
    await db.invoices.insert_many([dict(zip(keys, row)) for row in [
        ("INV-1", "V1", "Acme Paper", "AC-222", 1250),        # release
        ("INV-2", "V2", "Globex Supplies", "GX-999", 9400),   # hold
        ("INV-3", "V3", "Initech Services", "IN-333", 5100),  # release
        ("INV-4", "V1", "Acme Papers", "AC-111", 1300),       # hold: wrong name
        ("INV-5", "V3", "Initech Services", "IN-999", 7600)]])  # hold: new account

if __name__ == "__main__":
    asyncio.run(seed())