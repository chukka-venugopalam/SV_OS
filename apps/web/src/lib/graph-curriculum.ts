/**
 * Curriculum structure + layout for the knowledge map.
 *
 * The data is a prerequisite DAG with a built-in hierarchy:
 *   subject ("act", 1–8)  →  topic ("district")  →  concept (node)
 * Edges point from "learn this first" to "learn this next".
 *
 * Everything here is pure so it can be unit-tested without a browser.
 */

export interface MapNode {
  id: string;
  title: string;
  slug: string;
  description?: string;
  difficulty?: string;
  estimated_minutes?: number | null;
  act?: number | null;
  district?: string | null;
  chapter_number?: number | null;
}

export interface MapEdge {
  id: string;
  source_id: string;
  target_id: string;
}

/** Subject names, derived from the topics each act contains. */
export const ACT_TITLES: Record<number, string> = {
  1: 'Digital Logic & Math',
  2: 'Computer Architecture',
  3: 'Algorithms & Data Structures',
  4: 'Operating Systems',
  5: 'Computer Networks',
  6: 'Databases',
  7: 'Theory & Compilers',
  8: 'Advanced Topics & Careers',
};

export const UNSORTED_ACT = 0;
export const UNSORTED_TOPIC = 'unsorted';

export function actTitle(act: number): string {
  return ACT_TITLES[act] ?? (act === UNSORTED_ACT ? 'Other concepts' : `Subject ${act}`);
}

/** "D2-SQL-Mastery" → "SQL Mastery", "D1-boolean-algebra" → "Boolean algebra". */
export function topicTitle(district: string | null | undefined): string {
  if (!district || district === UNSORTED_TOPIC) return 'Other';
  const cleaned = district
    .replace(/^D\d+-/, '')
    .replace(/-&-/g, ' & ')
    .replace(/-/g, ' ')
    .trim();
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function topicOrder(district: string): number {
  const m = /^D(\d+)-/.exec(district);
  return m ? Number(m[1]) : 999;
}

export interface TopicGroup {
  key: string;
  title: string;
  act: number;
  nodeIds: string[];
}

export interface ActGroup {
  act: number;
  title: string;
  topics: TopicGroup[];
  nodeIds: string[];
}

export interface Curriculum {
  acts: ActGroup[];
  nodeById: Map<string, MapNode>;
  /** node id → ids that must be learned before it */
  incoming: Map<string, string[]>;
  /** node id → ids it unlocks */
  outgoing: Map<string, string[]>;
  actOf: (id: string) => number;
  topicOf: (id: string) => string;
}

export function buildCurriculum(nodes: MapNode[], edges: MapEdge[]): Curriculum {
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const incoming = new Map<string, string[]>();
  const outgoing = new Map<string, string[]>();
  for (const n of nodes) {
    incoming.set(n.id, []);
    outgoing.set(n.id, []);
  }
  for (const e of edges) {
    if (!nodeById.has(e.source_id) || !nodeById.has(e.target_id) || e.source_id === e.target_id) {
      continue;
    }
    outgoing.get(e.source_id)!.push(e.target_id);
    incoming.get(e.target_id)!.push(e.source_id);
  }

  const actOf = (id: string) => nodeById.get(id)?.act ?? UNSORTED_ACT;
  const topicOf = (id: string) => nodeById.get(id)?.district ?? UNSORTED_TOPIC;

  const byAct = new Map<number, Map<string, string[]>>();
  const ordered = [...nodes].sort(
    (a, b) =>
      (a.chapter_number ?? 1e9) - (b.chapter_number ?? 1e9) || a.title.localeCompare(b.title),
  );
  for (const n of ordered) {
    const act = actOf(n.id);
    const topic = topicOf(n.id);
    if (!byAct.has(act)) byAct.set(act, new Map());
    const topics = byAct.get(act)!;
    if (!topics.has(topic)) topics.set(topic, []);
    topics.get(topic)!.push(n.id);
  }

  const acts: ActGroup[] = [...byAct.entries()]
    .sort(([a], [b]) => (a || 999) - (b || 999))
    .map(([act, topics]) => {
      const groups: TopicGroup[] = [...topics.entries()]
        .sort(([a], [b]) => topicOrder(a) - topicOrder(b) || a.localeCompare(b))
        .map(([key, nodeIds]) => ({ key, title: topicTitle(key), act, nodeIds }));
      return {
        act,
        title: actTitle(act),
        topics: groups,
        nodeIds: groups.flatMap((g) => g.nodeIds),
      };
    });

  return { acts, nodeById, incoming, outgoing, actOf, topicOf };
}

export interface GroupLink {
  from: string;
  to: string;
  weight: number;
}

/** Collapse concept edges into edges between groups (subjects or topics). */
export function aggregateLinks(
  edges: MapEdge[],
  groupOf: (nodeId: string) => string | null,
): GroupLink[] {
  const counts = new Map<string, GroupLink>();
  for (const e of edges) {
    const from = groupOf(e.source_id);
    const to = groupOf(e.target_id);
    if (from === null || to === null || from === to) continue;
    const key = `${from}\u0000${to}`;
    const existing = counts.get(key);
    if (existing) existing.weight += 1;
    else counts.set(key, { from, to, weight: 1 });
  }
  return [...counts.values()];
}

/** Every concept that must be learned before `id` (transitive), excluding `id`. */
export function ancestorsOf(id: string, incoming: Map<string, string[]>): Set<string> {
  return walk(id, incoming);
}

/** Every concept that `id` eventually unlocks (transitive), excluding `id`. */
export function descendantsOf(id: string, outgoing: Map<string, string[]>): Set<string> {
  return walk(id, outgoing);
}

function walk(start: string, adjacency: Map<string, string[]>): Set<string> {
  const seen = new Set<string>();
  const stack = [...(adjacency.get(start) ?? [])];
  while (stack.length) {
    const cur = stack.pop()!;
    if (seen.has(cur) || cur === start) continue;
    seen.add(cur);
    for (const next of adjacency.get(cur) ?? []) stack.push(next);
  }
  return seen;
}

// ── Layout ──────────────────────────────────────────────────────────

export interface LayoutItem {
  id: string;
  w: number;
  h: number;
}

export interface LayoutLink {
  from: string;
  to: string;
}

export interface Placed {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  layer: number;
}

export interface LayoutResult {
  placed: Record<string, Placed>;
  width: number;
  height: number;
}

interface LayoutOptions {
  gapX?: number;
  gapY?: number;
  pad?: number;
}

/**
 * Top-to-bottom layered layout: a node sits one row below its deepest prerequisite.
 * Rows are ordered by the average position of their neighbours to cut edge crossings.
 */
export function layeredLayout(
  items: LayoutItem[],
  links: LayoutLink[],
  { gapX = 28, gapY = 64, pad = 28 }: LayoutOptions = {},
): LayoutResult {
  const ids = new Set(items.map((i) => i.id));
  const valid = links.filter((l) => ids.has(l.from) && ids.has(l.to) && l.from !== l.to);

  const preds = new Map<string, string[]>();
  const succs = new Map<string, string[]>();
  for (const i of items) {
    preds.set(i.id, []);
    succs.set(i.id, []);
  }
  for (const l of valid) {
    preds.get(l.to)!.push(l.from);
    succs.get(l.from)!.push(l.to);
  }

  // Longest-path layering (Kahn). Nodes left over are in a cycle: park them below the rest.
  const layer = new Map<string, number>();
  const indeg = new Map(items.map((i) => [i.id, preds.get(i.id)!.length]));
  const queue = items.filter((i) => indeg.get(i.id) === 0).map((i) => i.id);
  for (const id of queue) layer.set(id, 0);
  while (queue.length) {
    const u = queue.shift()!;
    for (const v of succs.get(u)!) {
      layer.set(v, Math.max(layer.get(v) ?? 0, (layer.get(u) ?? 0) + 1));
      indeg.set(v, indeg.get(v)! - 1);
      if (indeg.get(v) === 0) queue.push(v);
    }
  }
  const maxAssigned = Math.max(-1, ...layer.values());
  for (const i of items) if (!layer.has(i.id)) layer.set(i.id, maxAssigned + 1);

  const rowCount = Math.max(0, ...layer.values()) + 1;
  const rows: string[][] = Array.from({ length: rowCount }, () => []);
  for (const i of items) rows[layer.get(i.id)!].push(i.id);

  // Barycenter sweeps
  const index = new Map<string, number>();
  const reindex = () => rows.forEach((r) => r.forEach((id, k) => index.set(id, k)));
  reindex();
  const bary = (id: string, neighbours: string[]) =>
    neighbours.length
      ? neighbours.reduce((s, n) => s + (index.get(n) ?? 0), 0) / neighbours.length
      : (index.get(id) ?? 0);
  for (let pass = 0; pass < 3; pass++) {
    for (let r = 1; r < rows.length; r++) {
      rows[r].sort((a, b) => bary(a, preds.get(a)!) - bary(b, preds.get(b)!));
      reindex();
    }
    for (let r = rows.length - 2; r >= 0; r--) {
      rows[r].sort((a, b) => bary(a, succs.get(a)!) - bary(b, succs.get(b)!));
      reindex();
    }
  }

  const size = new Map(items.map((i) => [i.id, i]));
  const rowWidth = (r: string[]) =>
    r.reduce((s, id) => s + size.get(id)!.w, 0) + Math.max(0, r.length - 1) * gapX;
  const widest = Math.max(0, ...rows.map(rowWidth));
  const width = widest + pad * 2;

  const placed: Record<string, Placed> = {};
  let y = pad;
  rows.forEach((row, r) => {
    let x = pad + (widest - rowWidth(row)) / 2;
    const rowH = Math.max(0, ...row.map((id) => size.get(id)!.h));
    for (const id of row) {
      const it = size.get(id)!;
      placed[id] = { id, x, y: y + (rowH - it.h) / 2, w: it.w, h: it.h, layer: r };
      x += it.w + gapX;
    }
    y += rowH + gapY;
  });

  return { placed, width, height: Math.max(pad * 2, y - gapY + pad) };
}
