from falsealarm.identity import sign, verify

def test_replay(client):
    client.post("/reset")
    m = sign("pay-1", "t", {"a": 1})
    assert client.portal.call(verify, m)[0]
    assert not client.portal.call(verify, m)[0]