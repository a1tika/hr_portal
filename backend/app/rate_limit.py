import os
import time
from collections import defaultdict

from fastapi import HTTPException, Request, status


class RateLimiter:
    """Simple in-memory rate limiter. For production, use Redis-backed solution."""

    def __init__(self, max_requests: int = 5, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._requests: dict[str, list[float]] = defaultdict(list)
        self.enabled = os.environ.get("TESTING") != "1"

    def _cleanup(self, key: str):
        now = time.time()
        self._requests[key] = [t for t in self._requests[key] if now - t < self.window_seconds]

    def check(self, key: str):
        if not self.enabled:
            return
        self._cleanup(key)
        if len(self._requests[key]) >= self.max_requests:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Too many requests. Please try again in {self.window_seconds} seconds.",
            )
        self._requests[key].append(time.time())


auth_rate_limiter = RateLimiter(max_requests=10, window_seconds=60)


def check_auth_rate_limit(request: Request):
    client_ip = request.client.host if request.client else "unknown"
    auth_rate_limiter.check(client_ip)
