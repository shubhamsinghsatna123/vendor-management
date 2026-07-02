import redis
from app.config.settings import settings

class RedisClient:
    def __init__(self):
        self.client = redis.from_url(settings.REDIS_URL, decode_responses=True)

    def get(self, key: str) -> str | None:
        try:
            return self.client.get(key)
        except Exception:
            return None

    def set(self, key: str, value: str, expire_seconds: int = 3600) -> bool:
        try:
            return self.client.set(key, value, ex=expire_seconds)
        except Exception:
            return False

    def delete(self, key: str) -> bool:
        try:
            return self.client.delete(key) > 0
        except Exception:
            return False

redis_client = RedisClient()
