"""Bounded in-memory TTL cache and shared async HTTP client pool."""

import time
from collections import OrderedDict
from typing import Generic, Optional, TypeVar

import httpx

T = TypeVar("T")


class TTLCache(Generic[T]):
    """LRU-bounded TTL cache to optimize external API usage without unbounded memory growth."""

    def __init__(self, max_size: int = 128, default_ttl_seconds: int = 900) -> None:
        self._max_size = max(1, max_size)
        self._default_ttl = max(1, default_ttl_seconds)
        self._store: OrderedDict[str, tuple[float, T]] = OrderedDict()

    def get(self, key: str, ttl_seconds: Optional[int] = None) -> Optional[T]:
        entry = self._store.get(key)
        if entry is None:
            return None
        ts, val = entry
        ttl = self._default_ttl if ttl_seconds is None else ttl_seconds
        if (time.monotonic() - ts) >= ttl:
            self._store.pop(key, None)
            return None
        self._store.move_to_end(key)
        return val

    def set(self, key: str, value: T) -> None:
        if key in self._store:
            self._store.move_to_end(key)
        self._store[key] = (time.monotonic(), value)
        while len(self._store) > self._max_size:
            self._store.popitem(last=False)

    def clear(self) -> None:
        self._store.clear()

    def __len__(self) -> int:
        return len(self._store)


_http_client: Optional[httpx.AsyncClient] = None


def get_http_client() -> httpx.AsyncClient:
    """Return a shared httpx.AsyncClient with pooled connections and safe timeouts."""
    global _http_client
    if _http_client is None or _http_client.is_closed:
        _http_client = httpx.AsyncClient(
            timeout=httpx.Timeout(6.5, connect=3.5),
            limits=httpx.Limits(max_connections=30, max_keepalive_connections=10),
        )
    return _http_client


async def close_http_client() -> None:
    """Close shared httpx.AsyncClient cleanly on application shutdown."""
    global _http_client
    if _http_client is not None and not _http_client.is_closed:
        await _http_client.aclose()
        _http_client = None
