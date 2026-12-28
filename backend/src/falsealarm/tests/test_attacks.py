import pytest

@pytest.mark.parametrize("name", ["impersonation", "fake_reviews", "bad_work"])
def test_attack_fails(client, name):
    client.post("/reset")
    assert client.post(f"/attacks/{name}").json()["succeeded"] is False