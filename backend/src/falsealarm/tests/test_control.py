def test_stop_all(client):
    client.post("/reset")
    client.post("/stop-all")
    task = client.post("/tasks", json={"invoice_id": "INV-1"}).json()["task_id"]
    assert client.get(f"/tasks/{task}").json()["status"] == "stopped"
    client.post("/reset")