from .registry import agents

NEEDS = {"supplier": "read:vendors", "payment": "read:payments", "challenger": "read:all"}

async def discover():
    team, notes, everyone = {}, [], await agents()
    for skill, perm in NEEDS.items():
        fit = []
        for a in (x for x in everyone if skill in x["skills"]):
            if a["status"] != "active" or perm not in a["permissions"] or a["score"] < 35:
                notes.append(f"{a['name']} rejected: {a['status']}, score {a['score']}")
            else:
                fit.append(a)
        if not fit:
            raise ValueError(f"no eligible {skill} agent")
        best = max(fit, key=lambda a: a["score"])
        team[skill] = best["_id"]
        notes.append(f"{best['name']} chosen for {skill}: score {best['score']}")
    return team, notes