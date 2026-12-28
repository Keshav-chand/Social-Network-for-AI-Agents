from .audit import timeline

async def report(task_id):
    lines = [f"- {e['at']:%H:%M:%S} | {e['who']} | {e['what']} | {e['why']} | {e['effect']}"
            for e in await timeline(task_id)]
    return f"# Why report: {task_id}\n\n" + "\n".join(lines)