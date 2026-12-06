"""AI context building must survive a failing query without poisoning the session."""

import re
import uuid
from pathlib import Path

import pytest

from app.services.ai.context_engine import ContextEngine

ACTIVITY_SQL = Path(__file__).resolve().parents[1] / 'app' / 'services' / 'activity_feed.py'


def test_activity_union_ids_are_text() -> None:
    """uuid || text in a UNION with a bare uuid column fails in Postgres."""
    src = ACTIVITY_SQL.read_text()
    assert not re.search(r'\b(up|bm|fv)\.id AS id', src)
    assert not re.search(r"\b(up|bm|fv)\.id \|\| '", src)


class _Savepoint:
    def __init__(self, log: list[str]) -> None:
        self._log = log

    async def __aenter__(self) -> None:
        self._log.append('enter')

    async def __aexit__(self, exc_type, *_exc) -> bool:
        self._log.append('rollback' if exc_type else 'release')
        return False


class _Session:
    def __init__(self, log: list[str]) -> None:
        self._log = log

    def begin_nested(self) -> _Savepoint:
        return _Savepoint(self._log)

    async def execute(self, *_args, **_kwargs):
        raise RuntimeError('boom')


class _Uow:
    def __init__(self, log: list[str]) -> None:
        self.session = _Session(log)


class _FailingActivity:
    async def get_feed(self, *_args, **_kwargs):
        raise RuntimeError('UNION types uuid and text cannot be matched')


@pytest.mark.asyncio
async def test_failed_step_is_rolled_back_and_context_still_returns() -> None:
    log: list[str] = []
    engine = ContextEngine.__new__(ContextEngine)
    engine._uow = _Uow(log)
    engine._activity = _FailingActivity()

    ctx = await engine.build_context(
        user_id=uuid.uuid4(), include_progress=False, include_recommendations=False
    )

    assert isinstance(ctx, dict)
    assert ctx['activity'] == []
    assert 'rollback' in log  # failed step was isolated in a savepoint
