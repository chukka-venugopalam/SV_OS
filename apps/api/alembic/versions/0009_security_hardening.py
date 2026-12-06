"""Security hardening: RLS, security_invoker views, function search_path, FK indexes.

Mirrors the SQL already applied to the Supabase project (migration
``security_hardening_rls_views_functions_fk_indexes``). Idempotent, so it is
safe to run on a database where that SQL was already applied.

The backend connects as ``postgres`` (BYPASSRLS), so enabling RLS without
policies only blocks the Supabase Data API roles (anon / authenticated).

Revision ID: 0009
Revises: 0008
"""

from collections.abc import Sequence

from alembic import op

revision: str = '0009'
down_revision: str | None = '0008'
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

VIEWS = ('knowledge_node_unlocks', 'v_node_statistics', 'v_user_progress_summary')
FUNCTIONS = ('update_search_vector()', 'update_updated_at_column()')


def upgrade() -> None:
    op.execute(
        """
        DO $$
        DECLARE t text;
        BEGIN
          FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
            EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
          END LOOP;
        END $$;
        """
    )
    for view in VIEWS:
        op.execute(f'ALTER VIEW IF EXISTS public.{view} SET (security_invoker = true)')
    for fn in FUNCTIONS:
        op.execute(f"ALTER FUNCTION public.{fn} SET search_path = ''")
    op.execute('CREATE INDEX IF NOT EXISTS ix_bookmarks_node_id ON public.bookmarks (node_id)')
    op.execute('CREATE INDEX IF NOT EXISTS ix_favorites_node_id ON public.favorites (node_id)')
    op.execute(
        'CREATE INDEX IF NOT EXISTS ix_knowledge_nodes_reviewed_by '
        'ON public.knowledge_nodes (reviewed_by)'
    )


def downgrade() -> None:
    op.execute('DROP INDEX IF EXISTS public.ix_knowledge_nodes_reviewed_by')
    op.execute('DROP INDEX IF EXISTS public.ix_favorites_node_id')
    op.execute('DROP INDEX IF EXISTS public.ix_bookmarks_node_id')
    for fn in FUNCTIONS:
        op.execute(f'ALTER FUNCTION public.{fn} RESET search_path')
    for view in VIEWS:
        op.execute(f'ALTER VIEW IF EXISTS public.{view} RESET (security_invoker)')
    op.execute(
        """
        DO $$
        DECLARE t text;
        BEGIN
          FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
            EXECUTE format('ALTER TABLE public.%I DISABLE ROW LEVEL SECURITY', t);
          END LOOP;
        END $$;
        """
    )
