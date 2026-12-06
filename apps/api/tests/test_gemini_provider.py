"""Gemini chat provider — request shape, parsing, streaming, factory (no network)."""

import json

import httpx
import pytest

from app.services.ai.providers.llm_base import LLMMessage
from app.services.ai.providers.llm_gemini import GeminiChatProvider

MSGS = [
    LLMMessage(role='system', content='You are a tutor.'),
    LLMMessage(role='user', content='Hi'),
    LLMMessage(role='assistant', content='Hello'),
    LLMMessage(role='user', content='Explain DNS'),
]


def _provider(handler) -> GeminiChatProvider:
    p = GeminiChatProvider(api_key='test-key', model='gemini-test')
    p._client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    return p


def test_payload_maps_roles_and_system() -> None:
    payload = GeminiChatProvider(api_key='k')._payload(MSGS, 0.3, 100)
    assert payload['systemInstruction']['parts'] == [{'text': 'You are a tutor.'}]
    assert [c['role'] for c in payload['contents']] == ['user', 'model', 'user']
    assert payload['generationConfig'] == {'temperature': 0.3, 'maxOutputTokens': 100}


@pytest.mark.asyncio
async def test_chat_parses_response_and_uses_header_auth() -> None:
    seen: dict = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen['url'] = str(request.url)
        seen['key'] = request.headers.get('x-goog-api-key')
        return httpx.Response(
            200,
            json={
                'candidates': [
                    {
                        'content': {'parts': [{'text': 'DNS maps '}, {'text': 'names.'}]},
                        'finishReason': 'STOP',
                    }
                ],
                'usageMetadata': {
                    'promptTokenCount': 5,
                    'candidatesTokenCount': 3,
                    'totalTokenCount': 8,
                },
            },
        )

    result = await _provider(handler).chat(MSGS)
    assert result.content == 'DNS maps names.'
    assert result.usage['total_tokens'] == 8
    assert seen['key'] == 'test-key'
    assert 'key=' not in seen['url']
    assert seen['url'].endswith('/models/gemini-test:generateContent')


@pytest.mark.asyncio
async def test_validate_connection_false_without_key() -> None:
    assert await GeminiChatProvider(api_key='').validate_connection() is False


def test_factory_selects_gemini(monkeypatch: pytest.MonkeyPatch) -> None:
    from app.services.ai.chat_service import ChatService

    monkeypatch.setenv('AI_CHAT_PROVIDER', 'gemini')
    monkeypatch.setenv('GEMINI_API_KEY', 'k')
    svc = ChatService.__new__(ChatService)
    assert isinstance(svc._create_provider(), GeminiChatProvider)


@pytest.mark.asyncio
async def test_stream_yields_tokens(monkeypatch: pytest.MonkeyPatch) -> None:
    body = '\n'.join(
        'data: ' + json.dumps({'candidates': [{'content': {'parts': [{'text': t}]}}]})
        for t in ('A', 'B')
    )
    real = httpx.AsyncClient

    class Patched(real):
        def __init__(self, *a, **kw) -> None:
            kw['transport'] = httpx.MockTransport(lambda _request: httpx.Response(200, text=body))
            super().__init__(*a, **kw)

    monkeypatch.setattr('app.services.ai.providers.llm_gemini.httpx.AsyncClient', Patched)
    tokens = [t async for t in GeminiChatProvider(api_key='k').chat_stream(MSGS)]
    assert tokens == ['A', 'B']
