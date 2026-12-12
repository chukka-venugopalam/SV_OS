'use client';

import { Badge, Button, LoadingState } from '@sv-os/ui';
import { BookOpen, ChevronRight, ExternalLink, Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';

import {
  ConceptMap,
  type MapItem,
  type MapItemStatus,
  type MapLink,
} from '@/components/graph/concept-map';
import { useSubgraph } from '@/hooks/use-graph';
import { useAllProgress } from '@/hooks/use-progress';
import {
  aggregateLinks,
  ancestorsOf,
  buildCurriculum,
  descendantsOf,
  topicTitle,
  type MapEdge,
  type MapNode,
} from '@/lib/graph-curriculum';

export const dynamic = 'force-dynamic';

type SubgraphData = { nodes: MapNode[]; edges: MapEdge[] } | null;

interface View {
  act: number | null;
  topic: string | null;
  node: string | null; // slug
}

const MAX_CONTEXT = 4;

function Legend() {
  return (
    <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-neutral-600 dark:text-neutral-400">
      <li className="flex items-center gap-2">
        <span className="bg-primary-600 flex h-4 w-4 items-center justify-center rounded-full">
          <span className="h-1.5 w-1.5 rounded-full bg-white" />
        </span>
        Completed
      </li>
      <li className="flex items-center gap-2">
        <span className="border-primary-500 flex h-4 w-4 items-center justify-center rounded-full border-2">
          <span className="bg-primary-500 h-1.5 w-1.5 rounded-full" />
        </span>
        In progress
      </li>
      <li className="flex items-center gap-2">
        <span className="h-4 w-4 rounded-full border-2 border-neutral-300 dark:border-neutral-600" />
        Not started
      </li>
      <li className="flex items-center gap-2">
        <span className="bg-accent-500 h-1 w-6 rounded-full" />
        Your route to the selected concept
      </li>
    </ul>
  );
}

export default function GraphPage() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const { data: raw, isLoading, isError, refetch } = useSubgraph(null, 2);
  const { data: progress } = useAllProgress();
  const data = raw as SubgraphData;

  const nodes = useMemo(() => data?.nodes ?? [], [data]);
  const edges = useMemo(() => data?.edges ?? [], [data]);
  const curriculum = useMemo(() => buildCurriculum(nodes, edges), [nodes, edges]);

  const statusById = useMemo(() => {
    const m = new Map<string, MapItemStatus>();
    for (const p of progress ?? []) {
      if (p.status === 'completed' || p.status === 'mastered') m.set(p.node_id, 'completed');
      else if (p.status === 'learning') m.set(p.node_id, 'learning');
    }
    return m;
  }, [progress]);

  // ── Where are we? (URL is the source of truth, so every view is shareable) ──
  const selectedNode = useMemo(() => {
    const slug = params.get('node');
    return slug ? (nodes.find((n) => n.slug === slug) ?? null) : null;
  }, [params, nodes]);

  const view: View = useMemo(() => {
    const actParam = params.get('act');
    let act = actParam ? Number(actParam) : null;
    let topic = params.get('topic');
    if (selectedNode) {
      act = curriculum.actOf(selectedNode.id);
      topic = curriculum.topicOf(selectedNode.id);
    }
    return { act: Number.isFinite(act) ? act : null, topic, node: selectedNode?.slug ?? null };
  }, [params, selectedNode, curriculum]);

  const go = useCallback(
    (next: Partial<View>) => {
      const qs = new URLSearchParams();
      const merged = { act: null, topic: null, node: null, ...next } as View;
      if (merged.act !== null) qs.set('act', String(merged.act));
      if (merged.topic) qs.set('topic', merged.topic);
      if (merged.node) qs.set('node', merged.node);
      const query = qs.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [router, pathname],
  );

  const level: 'subjects' | 'topics' | 'concepts' = view.topic
    ? 'concepts'
    : view.act !== null
      ? 'topics'
      : 'subjects';

  const activeAct = curriculum.acts.find((a) => a.act === view.act) ?? null;
  const activeTopic = activeAct?.topics.find((t) => t.key === view.topic) ?? null;

  const progressOf = useCallback(
    (ids: string[]) => ({
      done: ids.filter((id) => statusById.get(id) === 'completed').length,
      total: ids.length,
    }),
    [statusById],
  );

  // ── Build what to draw for the current level ────────────────────────────────
  const { items, links, routeIds } = useMemo(() => {
    const items: MapItem[] = [];
    let links: MapLink[] = [];
    const routeIds = new Set<string>();

    if (level === 'subjects') {
      for (const a of curriculum.acts) {
        items.push({
          id: `act:${a.act}`,
          kind: 'subject',
          title: a.title,
          index: a.act || undefined,
          subtitle: `${a.nodeIds.length} concepts · ${a.topics.length} topics`,
          progress: progressOf(a.nodeIds),
        });
      }
      links = aggregateLinks(edges, (id) => `act:${curriculum.actOf(id)}`);
    } else if (level === 'topics' && activeAct) {
      for (const t of activeAct.topics) {
        items.push({
          id: `topic:${t.key}`,
          kind: 'topic',
          title: t.title,
          subtitle: `${t.nodeIds.length} concepts`,
          progress: progressOf(t.nodeIds),
        });
      }
      links = aggregateLinks(edges, (id) =>
        curriculum.actOf(id) === activeAct.act ? `topic:${curriculum.topicOf(id)}` : null,
      );
    } else if (level === 'concepts' && activeTopic) {
      const inTopic = new Set(activeTopic.nodeIds);
      for (const id of activeTopic.nodeIds) {
        const n = curriculum.nodeById.get(id)!;
        items.push({
          id,
          kind: 'concept',
          title: n.title,
          status: statusById.get(id) ?? 'not_started',
        });
      }
      links = edges
        .filter((e) => inTopic.has(e.source_id) && inTopic.has(e.target_id))
        .map((e) => ({ from: e.source_id, to: e.target_id }));

      // A few neighbours from other topics, so you can see where this topic connects.
      const before = new Map<string, string>();
      const after = new Map<string, string>();
      for (const e of edges) {
        if (inTopic.has(e.target_id) && !inTopic.has(e.source_id) && !before.has(e.source_id)) {
          before.set(e.source_id, e.target_id);
        }
        if (inTopic.has(e.source_id) && !inTopic.has(e.target_id) && !after.has(e.target_id)) {
          after.set(e.target_id, e.source_id);
        }
      }
      for (const [outside, inside] of [...before].slice(0, MAX_CONTEXT)) {
        const n = curriculum.nodeById.get(outside);
        if (!n) continue;
        items.push({ id: `ctx:${outside}`, kind: 'context', title: n.title });
        links.push({ from: `ctx:${outside}`, to: inside });
      }
      for (const [outside, inside] of [...after].slice(0, MAX_CONTEXT)) {
        const n = curriculum.nodeById.get(outside);
        if (!n) continue;
        items.push({ id: `ctx:${outside}`, kind: 'context', title: n.title });
        links.push({ from: inside, to: `ctx:${outside}` });
      }

      if (selectedNode && inTopic.has(selectedNode.id)) {
        for (const id of ancestorsOf(selectedNode.id, curriculum.incoming)) {
          if (inTopic.has(id)) routeIds.add(id);
        }
      }
    }
    return { items, links, routeIds };
  }, [level, curriculum, edges, activeAct, activeTopic, progressOf, statusById, selectedNode]);

  const handleActivate = useCallback(
    (id: string) => {
      if (id.startsWith('act:')) return go({ act: Number(id.slice(4)) });
      if (id.startsWith('topic:')) return go({ act: view.act, topic: id.slice(6) });
      if (id.startsWith('ctx:')) {
        const n = curriculum.nodeById.get(id.slice(4));
        if (n) go({ node: n.slug });
        return;
      }
      const n = curriculum.nodeById.get(id);
      if (n) go({ act: view.act, topic: view.topic, node: n.slug === view.node ? null : n.slug });
    },
    [go, view, curriculum],
  );

  // ── Search ──────────────────────────────────────────────────────────────────
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return nodes.filter((n) => n.title.toLowerCase().includes(q)).slice(0, 8);
  }, [query, nodes]);

  // ── Selected concept details ────────────────────────────────────────────────
  const detail = useMemo(() => {
    if (!selectedNode) return null;
    const needs = ancestorsOf(selectedNode.id, curriculum.incoming).size;
    const unlocks = descendantsOf(selectedNode.id, curriculum.outgoing).size;
    const direct = (ids: string[]) =>
      ids.map((id) => curriculum.nodeById.get(id)).filter((n): n is MapNode => !!n);
    return {
      needs,
      unlocks,
      prerequisites: direct(curriculum.incoming.get(selectedNode.id) ?? []),
      next: direct(curriculum.outgoing.get(selectedNode.id) ?? []),
    };
  }, [selectedNode, curriculum]);

  const heading =
    level === 'subjects'
      ? 'Pick a subject to open it'
      : level === 'topics'
        ? `Topics in ${activeAct?.title}`
        : `Concepts in ${topicTitle(view.topic)}`;
  const hint =
    level === 'subjects'
      ? 'Arrows run from what you learn first to what it unlocks. Thicker arrows mean more concepts depend on the earlier subject.'
      : level === 'topics'
        ? 'Each card is a group of related concepts. Open one to see the concepts inside.'
        : 'Select a concept to see everything you need to learn before it.';

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col lg:h-[calc(100vh-3.5rem)]">
      {/* Header */}
      <div className="border-b border-neutral-200 bg-neutral-50/80 px-4 py-3 backdrop-blur-xl dark:border-neutral-800 dark:bg-neutral-950/80">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <div>
            <h1 className="font-display text-xl font-bold tracking-tight">Knowledge map</h1>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {nodes.length} concepts · {edges.length} connections · {curriculum.acts.length}{' '}
              subjects
            </p>
          </div>

          <div className="relative ml-auto w-full sm:w-72">
            <label htmlFor="map-search" className="sr-only">
              Find a concept
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <input
              id="map-search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setTimeout(() => setSearchOpen(false), 120)}
              placeholder="Find a concept…"
              autoComplete="off"
              className="focus:border-primary-500 focus:ring-primary-500/30 h-10 w-full rounded-lg border border-neutral-200 bg-white pl-9 pr-3 text-sm outline-none focus:ring-2 dark:border-neutral-700 dark:bg-neutral-900"
            />
            {searchOpen && matches.length > 0 && (
              <ul
                role="listbox"
                className="absolute z-30 mt-1 max-h-72 w-full overflow-auto rounded-lg border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-700 dark:bg-neutral-900"
              >
                {matches.map((n) => (
                  <li key={n.id} role="option" aria-selected="false">
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        go({ node: n.slug });
                        setQuery('');
                        setSearchOpen(false);
                      }}
                      className="flex w-full flex-col rounded-md px-3 py-2 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                      <span className="text-sm font-medium">{n.title}</span>
                      <span className="text-xs text-neutral-500">
                        {curriculum.acts.find((a) => a.act === curriculum.actOf(n.id))?.title} ·{' '}
                        {topicTitle(curriculum.topicOf(n.id))}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Breadcrumb */}
        <nav aria-label="Map location" className="mt-3 flex flex-wrap items-center gap-1 text-sm">
          <button
            type="button"
            onClick={() => go({})}
            className={
              level === 'subjects'
                ? 'font-semibold'
                : 'text-primary-600 dark:text-primary-300 hover:underline'
            }
            aria-current={level === 'subjects' ? 'page' : undefined}
          >
            All subjects
          </button>
          {activeAct && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
              <button
                type="button"
                onClick={() => go({ act: activeAct.act })}
                className={
                  level === 'topics'
                    ? 'font-semibold'
                    : 'text-primary-600 dark:text-primary-300 hover:underline'
                }
                aria-current={level === 'topics' ? 'page' : undefined}
              >
                {activeAct.title}
              </button>
            </>
          )}
          {activeTopic && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
              <span className="font-semibold" aria-current="page">
                {activeTopic.title}
              </span>
            </>
          )}
        </nav>
      </div>

      {/* Body */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <section
          className="flex min-h-[70vh] min-w-0 flex-1 flex-col lg:min-h-0"
          aria-label="Knowledge map"
        >
          <div className="space-y-2 border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
            <h2 className="font-display text-base font-semibold">{heading}</h2>
            <p className="max-w-2xl text-sm text-neutral-600 dark:text-neutral-400">{hint}</p>
            {level === 'concepts' && <Legend />}
          </div>

          {isLoading ? (
            <div className="flex flex-1 items-center justify-center">
              <LoadingState message="Loading the map…" />
            </div>
          ) : isError ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3" role="alert">
              <p className="text-error-600 dark:text-error-400 text-sm">The map could not load.</p>
              <Button variant="accent" size="sm" onClick={() => refetch()}>
                Try again
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-1 items-center justify-center text-sm text-neutral-500">
              Nothing to show here yet.
            </div>
          ) : (
            <ConceptMap
              key={`${level}-${view.act}-${view.topic}`}
              items={items}
              links={links}
              selectedId={selectedNode?.id ?? null}
              routeIds={routeIds}
              onActivate={handleActivate}
              className="min-h-0 flex-1 px-2 py-4"
            />
          )}
        </section>

        {/* Detail panel */}
        <aside
          aria-label="Concept details"
          className={`w-full shrink-0 overflow-y-auto border-t border-neutral-200 p-4 lg:w-80 lg:border-l lg:border-t-0 dark:border-neutral-800 ${selectedNode ? '' : 'hidden lg:block'}`}
        >
          {selectedNode && detail ? (
            <div className="space-y-4">
              <div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {activeAct?.title} · {topicTitle(view.topic)}
                </p>
                <h2 className="font-display mt-1 text-xl font-bold leading-snug">
                  {selectedNode.title}
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedNode.difficulty && (
                  <Badge variant="info" size="sm" className="capitalize">
                    {selectedNode.difficulty}
                  </Badge>
                )}
                {selectedNode.estimated_minutes != null && (
                  <Badge variant="secondary" size="sm" className="flex items-center gap-1">
                    <BookOpen className="h-3 w-3" aria-hidden="true" />
                    {selectedNode.estimated_minutes} min
                  </Badge>
                )}
              </div>

              {selectedNode.description && (
                <p className="line-clamp-5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {selectedNode.description}
                </p>
              )}

              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
                  <dd className="font-display text-2xl font-bold">{detail.needs}</dd>
                  <dt className="text-xs text-neutral-500">to learn first</dt>
                </div>
                <div className="rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
                  <dd className="font-display text-2xl font-bold">{detail.unlocks}</dd>
                  <dt className="text-xs text-neutral-500">it unlocks</dt>
                </div>
              </dl>

              {detail.prerequisites.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold">Learn these first</h3>
                  <ul className="flex flex-wrap gap-1.5">
                    {detail.prerequisites.map((n) => (
                      <li key={n.id}>
                        <button
                          type="button"
                          onClick={() => go({ node: n.slug })}
                          className="hover:border-primary-400 rounded-md border border-neutral-200 px-2 py-1 text-xs font-medium dark:border-neutral-700"
                        >
                          {n.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {detail.next.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold">This leads to</h3>
                  <ul className="flex flex-wrap gap-1.5">
                    {detail.next.map((n) => (
                      <li key={n.id}>
                        <button
                          type="button"
                          onClick={() => go({ node: n.slug })}
                          className="hover:border-primary-400 rounded-md border border-neutral-200 px-2 py-1 text-xs font-medium dark:border-neutral-700"
                        >
                          {n.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <Button variant="accent" className="w-full" asChild>
                <Link href={`/explore/${selectedNode.slug}`}>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  Open this concept
                </Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-3 text-sm text-neutral-600 dark:text-neutral-400">
              <h2 className="font-display text-base font-semibold text-neutral-950 dark:text-neutral-50">
                How to read this map
              </h2>
              <p>
                Start with a subject, open a topic, then pick any concept. The orange route shows
                every concept you need to learn before it.
              </p>
              <p>Use the search box to jump straight to a concept you already have in mind.</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
