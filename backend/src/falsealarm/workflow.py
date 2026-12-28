import asyncio
from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from .db import db
from .identity import sign, verify
from .audit import log
from .agents import explain, supplier_agent, payment_agent, challenger_agent
from .verifier import truth, check
from .reputation import record

class State(TypedDict):
    task_id: str
    invoice_id: str
    team: dict
    reports: dict
    llm_ok: bool

class Halted(Exception):
    pass

async def guard(agent_id):
    a = await db.agents.find_one({"_id": agent_id})
    if a["status"] != "active" or await db.control.find_one({"_id": "stop_all"}):
        raise Halted()

def step(role, module):
    async def node(s: State):
        agent_id = s["team"][role]
        await guard(agent_id)
        await asyncio.sleep(3)  # gives the judge time to press Stop
        claims, evidence = await module.run(s["invoice_id"], s["reports"])
        why = await explain(role, claims)
        await guard(agent_id)
        msg = sign(agent_id, s["task_id"], claims)
        ok, reason = await verify(msg)
        if not ok:
            raise Halted()
        passed = check(claims, evidence, await truth(s["invoice_id"]))
        new = await record(agent_id, passed, 1 if passed else 3)
        await log(s["task_id"], agent_id, str(claims),
                  f"{why or 'LLM unavailable'} Evidence: {evidence}. Signature {reason}.",
                  f"reputation {new}")
        return {"reports": {**s["reports"], role: claims}, "llm_ok": s["llm_ok"] and bool(why)}
    return node

g = StateGraph(State)
previous = START
for role, module in [("supplier", supplier_agent), ("payment", payment_agent),
                    ("challenger", challenger_agent)]:
    g.add_node(f"{role}_step", step(role, module))
    g.add_edge(previous, f"{role}_step")
    previous = f"{role}_step"
g.add_edge(previous, END)
graph = g.compile()

async def run_task(task_id, invoice_id, team):
    try:
        s = await graph.ainvoke({"task_id": task_id, "invoice_id": invoice_id,
                                "team": team, "reports": {}, "llm_ok": True})
        verdict = s["reports"]["challenger"]["verdict"] if s["llm_ok"] else "hold"
        update = {"status": "awaiting_approval", "verdict": verdict}
    except Halted:
        update = {"status": "stopped"}
    except Exception as e:
        update = {"status": "failed", "verdict": "hold"}
        await log(task_id, "system", "failed", str(e))
    await db.tasks.update_one({"_id": task_id}, {"$set": update})
    await log(task_id, "system", update["status"], f"recommendation: {update.get('verdict')}")