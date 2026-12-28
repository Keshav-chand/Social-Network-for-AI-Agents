from pymongo import AsyncMongoClient
from .config import settings

db = AsyncMongoClient(settings.mongodb_uri)[settings.mongodb_db]

async def indexes():
    await db.nonces.create_index("at", expireAfterSeconds=120)