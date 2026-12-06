"""Boot smoke tests — catch import-time / route-resolution regressions.

Guards against runtime-needed imports being hidden under ``TYPE_CHECKING``
(FastAPI resolves dependency annotations at import / route-build time).
"""

import importlib
import pathlib

import pytest

from app.main import create_app

APP_DIR = pathlib.Path(__file__).resolve().parents[1] / 'app'
MODULES = sorted(
    '.'.join(p.relative_to(APP_DIR.parent).with_suffix('').parts)
    for p in APP_DIR.rglob('*.py')
    if p.name != '__init__.py'
)


@pytest.mark.parametrize('module', MODULES)
def test_module_imports(module: str) -> None:
    importlib.import_module(module)


def test_no_doubled_api_prefix() -> None:
    paths = create_app().openapi()['paths']
    assert not [p for p in paths if p.count('/api/v1') > 1]


def test_dependencies_not_treated_as_query_params() -> None:
    bad = {'uow', 'settings', 'session', 'db', 'request'}
    for route in create_app().routes:
        dep = getattr(route, 'dependant', None)
        if dep:
            assert not bad & {q.name for q in dep.query_params}, route.path


@pytest.mark.parametrize(
    ('method', 'path'),
    [
        ('post', '/api/v1/learning-paths/generate'),
        ('post', '/api/v1/assessments-platform/create'),
        ('post', '/api/v1/careers-platform/skill-gap'),
    ],
)
def test_user_scoped_routes_require_auth(method: str, path: str) -> None:
    from fastapi.testclient import TestClient

    client = TestClient(create_app())
    assert getattr(client, method)(path, json={}).status_code == 401
