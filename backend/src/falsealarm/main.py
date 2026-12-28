import uuid
from contextlib import asynccontextmanager
from fastapi import FastAPI, BackgroundTasks, Depends, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
from .config import settings
from .db import db, indexes
from .models import TaskIn, DecisionIn
from .registry import agents
from .discovery import discover
from .workflow import run_task
from .audit import log, timeline
from .report import report
from . import control
from .seed import seed
from .attacks import simulator

@asynccontextmanager
async def lifespan(app):
    await indexes()
    if not await db.agents.count_documents({}):
        await seed()
    yield

app = FastAPI(title="FalseAlarm", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=[settings.frontend_origin],
                   allow_methods=["*"], allow_headers=["*"])

def key(x_demo_key: str = Header("")):
    if x_demo_key != settings.demo_key:
        raise HTTPException(401, "wrong demo key")

admin = [Depends(key)]

@app.get("/health")
def health():
    return {"status": "healthy", "project": "FalseAlarm"}

@app.get("/agents")
async def get_agents():
    return await agents()

@app.get("/invoices")
async def invoices():
    return await db.invoices.find().to_list()

@app.post("/tasks")
async def create(body: TaskIn, bg: BackgroundTasks):
    if not await db.invoices.find_one({"_id": body.invoice_id}):
        raise HTTPException(404, "invoice not found")
    try:
        team, notes = await discover()
    except ValueError as e:
        raise HTTPException(409, str(e))
    task_id = uuid.uuid4().hex[:8]
    await db.tasks.insert_one({"_id": task_id, "team": team, "status": "running"})
    await log(task_id, "discovery", "team selected", "; ".join(notes))
    bg.add_task(run_task, task_id, body.invoice_id, team)
    return {"task_id": task_id, "team": team}

@app.get("/tasks/{task_id}")
async def get_task(task_id: str):
    task = await db.tasks.find_one({"_id": task_id})
    if not task:
        raise HTTPException(404, "task not found")
    return {**task, "timeline": await timeline(task_id)}

@app.get("/tasks/{task_id}/report", response_class=PlainTextResponse)
async def get_report(task_id: str):
    return PlainTextResponse(await report(task_id), headers={
        "Content-Disposition": "attachment; filename=why-report.md"})

@app.post("/tasks/{task_id}/decision", dependencies=admin)
async def decision(task_id: str, body: DecisionIn):
    if not await control.decide_task(task_id, body.decision):
        raise HTTPException(409, "task cannot be decided")
    return {"ok": True}

@app.post("/agents/{agent_id}/stop", dependencies=admin)
async def stop(agent_id: str):
    await control.set_agent(agent_id, "stopped")
    return {"ok": True}

@app.post("/agents/{agent_id}/restore", dependencies=admin)
async def restore(agent_id: str):
    await control.set_agent(agent_id, "active")
    return {"ok": True}

@app.post("/stop-all", dependencies=admin)
async def stop_everything():
    await control.stop_all()
    return {"ok": True}

@app.post("/attacks/{name}", dependencies=admin)
async def attack(name: str):
    if name not in simulator.ATTACKS:
        raise HTTPException(404, "unknown attack")
    return await simulator.run(name)

@app.post("/reset", dependencies=admin)
async def reset():
    await seed()
    return {"ok": True}