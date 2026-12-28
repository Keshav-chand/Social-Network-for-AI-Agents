import hashlib, json, time, uuid
from datetime import datetime, timezone
from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey, Ed25519PublicKey
from pymongo.errors import DuplicateKeyError
from .config import settings
from .db import db

def private_key(agent_id):
    seed = hashlib.sha256(f"{settings.key_seed}:{agent_id}".encode()).digest()
    return Ed25519PrivateKey.from_private_bytes(seed)

def public_hex(agent_id):
    return private_key(agent_id).public_key().public_bytes_raw().hex()

def payload(m):
    body = hashlib.sha256(json.dumps(m["body"], sort_keys=True).encode()).hexdigest()
    return json.dumps([m["agent_id"], m["task_id"], body, m["ts"], m["nonce"]]).encode()

def sign(agent_id, task_id, body, key_of=None):
    m = {"agent_id": agent_id, "task_id": task_id, "body": body,
         "ts": time.time(), "nonce": uuid.uuid4().hex}
    m["sig"] = private_key(key_of or agent_id).sign(payload(m)).hex()
    return m

async def verify(m):
    agent = await db.agents.find_one({"_id": m["agent_id"]})
    if not agent:
        return False, "unknown agent"
    try:
        key = Ed25519PublicKey.from_public_bytes(bytes.fromhex(agent["public_key"]))
        key.verify(bytes.fromhex(m["sig"]), payload(m))
    except (InvalidSignature, ValueError):
        return False, "bad signature"
    if abs(time.time() - m["ts"]) > 60:
        return False, "message expired"
    try:
        await db.nonces.insert_one({"_id": m["nonce"], "at": datetime.now(timezone.utc)})
    except DuplicateKeyError:
        return False, "replayed message"
    return True, "verified"