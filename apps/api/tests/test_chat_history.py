"""Chat history must come from an explicit async query, never a lazy relationship."""

import uuid
from types import SimpleNamespace

import pytest

from app.services.ai.chat_service import ChatService


class _Result:
    def __init__(self, rows: list) -> None:
        self._rows = rows

    def scalars(self) -> '_Result':
        return self

    def all(self) -> list:
        return self._rows


class _Session:
    def __init__(self, rows: list) -> None:
        self._rows = rows
        self.statements: list = []

    async def execute(self, statement):
        self.statements.append(statement)
        return _Result(self._rows)


def _service(rows: list) -> ChatService:
    svc = ChatService.__new__(ChatService)
    svc._uow = SimpleNamespace(session=_Session(rows))
    return svc


@pytest.mark.asyncio
async def test_load_history_returns_oldest_first_via_query() -> None:
    newest_first = [
        SimpleNamespace(role='assistant', content='b'),
        SimpleNamespace(role='user', content='a'),
    ]
    svc = _service(newest_first)
    history = await svc._load_history(uuid.uuid4())
    assert [m.content for m in history] == ['a', 'b']
    assert len(svc._uow.session.statements) == 1


def test_build_messages_uses_given_history_without_touching_session() -> None:
    svc = _service([])
    svc._build_system_prompt = lambda *_a, **_k: 'sys'
    history = [
        SimpleNamespace(role='user', content='hi'),
        SimpleNamespace(role='assistant', content='hello'),
        SimpleNamespace(role='system', content='ignored'),
    ]
    msgs = svc._build_messages(
        history=history, user_message='next', context={}, rag_results=[], prefs={}
    )
    assert [(m.role, m.content) for m in msgs] == [
        ('system', 'sys'),
        ('user', 'hi'),
        ('assistant', 'hello'),
        ('user', 'next'),
    ]


@pytest.mark.asyncio
async def test_provider_failure_becomes_sse_error_event() -> None:
    import json

    import httpx

    class _BadProvider:
        model_name = 'm'

        async def chat_stream(self, **_kw):
            request = httpx.Request('POST', 'https://x')
            raise httpx.HTTPStatusError(
                'x', request=request, response=httpx.Response(404, request=request)
            )
            yield ''  # pragma: no cover

    async def _noop(*_a, **_k):
        return None

    svc = _service([])
    svc._provider = _BadProvider()
    svc._get_or_create_session = lambda *_a, **_k: _async(
        SimpleNamespace(id=uuid.uuid4(), message_count=0)
    )
    svc._get_preferences = lambda *_a, **_k: _async({})
    svc._save_message = _noop
    svc._context_engine = SimpleNamespace(build_context=lambda **_k: _async({}))
    svc._rag = SimpleNamespace(search=lambda *_a, **_k: _async([]))
    svc._build_system_prompt = lambda *_a, **_k: 'sys'

    events = [e async for e in svc.chat_stream(user_id=uuid.uuid4(), message='hi')]
    payload = json.loads(events[-1].removeprefix('data: '))
    assert payload['type'] == 'error'
    assert 'not found' in payload['error']


async def _async(value):
    return value
