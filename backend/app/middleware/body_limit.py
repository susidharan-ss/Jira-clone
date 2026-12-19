"""Reject oversized or unsized request bodies on selected paths."""

import json

from starlette.types import ASGIApp, Receive, Scope, Send


class BodySizeLimitMiddleware:
    """Pure ASGI middleware: enforces a max Content-Length for POST paths in `limits`.

    Bodies without a Content-Length (chunked) are rejected with 411 on those
    paths, and the streamed size is checked too.
    """

    def __init__(self, app: ASGIApp, limits: dict[str, int]) -> None:
        self.app = app
        self.limits = limits

    async def _reject(self, send: Send, status: int, detail: str) -> None:
        body = json.dumps({"detail": detail}).encode()
        await send({
            "type": "http.response.start",
            "status": status,
            "headers": [
                (b"content-type", b"application/json"),
                (b"content-length", str(len(body)).encode()),
            ],
        })
        await send({"type": "http.response.body", "body": body})

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        limit = self.limits.get(scope.get("path", "")) if scope["type"] == "http" else None
        if limit is None or scope["method"] != "POST":
            await self.app(scope, receive, send)
            return

        headers = dict(scope["headers"])
        raw_length = headers.get(b"content-length")
        if raw_length is None:
            await self._reject(send, 411, "Content-Length required")
            return
        try:
            length = int(raw_length)
        except ValueError:
            await self._reject(send, 400, "Invalid Content-Length")
            return
        if length > limit:
            await self._reject(send, 413, "Request body too large")
            return

        received = 0

        async def limited_receive():
            nonlocal received
            message = await receive()
            if message["type"] == "http.request":
                received += len(message.get("body", b""))
                if received > limit:
                    raise ValueError("body too large")
            return message

        try:
            await self.app(scope, limited_receive, send)
        except ValueError:
            await self._reject(send, 413, "Request body too large")
