"""Gemini chat provider — Google Gemini via the Generative Language REST API.

Configuration (environment):
    ``GEMINI_API_KEY``     Google AI Studio API key (required)
    ``GEMINI_CHAT_MODEL``  Model id (default: ``gemini-3.6-flash``)

The API key is sent in the ``x-goog-api-key`` header (never in the URL, so it
does not leak into access logs).
"""

from __future__ import annotations

import json
import os
from typing import TYPE_CHECKING, Any

import httpx
from structlog.stdlib import get_logger

from app.services.ai.providers.llm_base import LLMMessage, LLMProvider, LLMResponse

if TYPE_CHECKING:
    from collections.abc import AsyncGenerator

logger = get_logger(__name__)

DEFAULT_MODEL = 'gemini-3.6-flash'
API_BASE = 'https://generativelanguage.googleapis.com/v1beta'


class GeminiChatProvider(LLMProvider):
    """Google Gemini chat provider (generateContent / streamGenerateContent)."""

    def __init__(
        self,
        api_key: str | None = None,
        model: str | None = None,
        base_url: str = API_BASE,
    ) -> None:
        self._api_key = api_key or os.getenv('GEMINI_API_KEY', '')
        self._model = model or os.getenv('GEMINI_CHAT_MODEL', DEFAULT_MODEL)
        self._base_url = base_url.rstrip('/')
        self._client = httpx.AsyncClient(timeout=60.0)

    @property
    def model_name(self) -> str:
        return self._model

    # ── Request building ───────────────────────────────────────────

    def _headers(self) -> dict[str, str]:
        return {'x-goog-api-key': self._api_key, 'Content-Type': 'application/json'}

    def _payload(
        self, messages: list[LLMMessage], temperature: float, max_tokens: int
    ) -> dict[str, Any]:
        system_parts = [{'text': m.content} for m in messages if m.role == 'system']
        contents = [
            {
                'role': 'model' if m.role == 'assistant' else 'user',
                'parts': [{'text': m.content}],
            }
            for m in messages
            if m.role != 'system'
        ]
        payload: dict[str, Any] = {
            'contents': contents,
            'generationConfig': {'temperature': temperature, 'maxOutputTokens': max_tokens},
        }
        if system_parts:
            payload['systemInstruction'] = {'parts': system_parts}
        return payload

    @staticmethod
    def _text(data: dict[str, Any]) -> str:
        candidates = data.get('candidates') or []
        if not candidates:
            return ''
        parts = (candidates[0].get('content') or {}).get('parts') or []
        return ''.join(p.get('text', '') for p in parts)

    # ── LLMProvider interface ──────────────────────────────────────

    async def chat(
        self,
        messages: list[LLMMessage],
        temperature: float = 0.7,
        max_tokens: int = 2048,
    ) -> LLMResponse:
        response = await self._client.post(
            f'{self._base_url}/models/{self._model}:generateContent',
            headers=self._headers(),
            json=self._payload(messages, temperature, max_tokens),
        )
        response.raise_for_status()
        data = response.json()
        usage = data.get('usageMetadata', {})
        candidates = data.get('candidates') or [{}]
        return LLMResponse(
            content=self._text(data),
            model=data.get('modelVersion', self._model),
            usage={
                'prompt_tokens': usage.get('promptTokenCount', 0),
                'completion_tokens': usage.get('candidatesTokenCount', 0),
                'total_tokens': usage.get('totalTokenCount', 0),
            },
            finish_reason=str(candidates[0].get('finishReason', 'STOP')).lower(),
        )

    async def chat_stream(
        self,
        messages: list[LLMMessage],
        temperature: float = 0.7,
        max_tokens: int = 2048,
    ) -> AsyncGenerator[str, None]:
        async with (
            httpx.AsyncClient(timeout=120.0) as client,
            client.stream(
                'POST',
                f'{self._base_url}/models/{self._model}:streamGenerateContent?alt=sse',
                headers=self._headers(),
                json=self._payload(messages, temperature, max_tokens),
            ) as response,
        ):
            response.raise_for_status()
            async for line in response.aiter_lines():
                if not line.startswith('data: '):
                    continue
                try:
                    token = self._text(json.loads(line[6:]))
                except (json.JSONDecodeError, AttributeError):
                    continue
                if token:
                    yield token

    async def validate_connection(self) -> bool:
        if not self._api_key:
            logger.warning('gemini_no_api_key')
            return False
        try:
            result = await self.chat([LLMMessage(role='user', content='ping')], max_tokens=8)
            return bool(result.content)
        except Exception as exc:
            logger.warning('gemini_connection_failed', error=str(exc))
            return False
