import redis.asyncio as aioredis
import os

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")


async def get_redis_client():
    return await aioredis.from_url(REDIS_URL)