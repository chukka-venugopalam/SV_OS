import { describe, expect, it } from 'vitest';

import {
  aggregateLinks,
  ancestorsOf,
  buildCurriculum,
  descendantsOf,
  layeredLayout,
  topicTitle,
  type MapEdge,
  type MapNode,
} from '../graph-curriculum';

const node = (id: string, act: number, district: string, chapter = 0): MapNode => ({
  id,
  slug: id,
  title: id.toUpperCase(),
  act,
  district,
  chapter_number: chapter,
});
const edge = (a: string, b: string): MapEdge => ({ id: `${a}-${b}`, source_id: a, target_id: b });

describe('topicTitle', () => {
  it('cleans district names', () => {
    expect(topicTitle('D2-SQL-Mastery')).toBe('SQL Mastery');
    expect(topicTitle('D1-boolean-algebra')).toBe('Boolean algebra');
    expect(topicTitle('D5-Application-&-Security')).toBe('Application & Security');
    expect(topicTitle(null)).toBe('Other');
  });
});

describe('buildCurriculum', () => {
  const nodes = [node('a', 1, 'D1-x'), node('b', 1, 'D2-y'), node('c', 2, 'D1-z')];
  const edges = [edge('a', 'b'), edge('b', 'c'), edge('a', 'ghost')];
  const c = buildCurriculum(nodes, edges);

  it('groups concepts into subjects and ordered topics', () => {
    expect(c.acts.map((a) => a.act)).toEqual([1, 2]);
    expect(c.acts[0].topics.map((t) => t.key)).toEqual(['D1-x', 'D2-y']);
  });

  it('ignores edges to unknown nodes', () => {
    expect(c.outgoing.get('a')).toEqual(['b']);
  });

  it('finds transitive prerequisites and unlocks', () => {
    expect([...ancestorsOf('c', c.incoming)].sort()).toEqual(['a', 'b']);
    expect([...descendantsOf('a', c.outgoing)].sort()).toEqual(['b', 'c']);
  });
});

describe('aggregateLinks', () => {
  it('counts cross-group edges and drops internal ones', () => {
    const edges = [edge('a', 'b'), edge('a', 'c'), edge('b', 'c'), edge('a', 'a2')];
    const group = (id: string) => (id === 'a' || id === 'a2' ? 'A' : id === 'b' ? 'B' : 'C');
    const links = aggregateLinks(edges, group);
    expect(links).toContainEqual({ from: 'A', to: 'B', weight: 1 });
    expect(links).toContainEqual({ from: 'A', to: 'C', weight: 1 });
    expect(links).toContainEqual({ from: 'B', to: 'C', weight: 1 });
    expect(links).toHaveLength(3);
  });
});

describe('layeredLayout', () => {
  const items = ['a', 'b', 'c', 'd'].map((id) => ({ id, w: 100, h: 40 }));

  it('places each node below its deepest prerequisite', () => {
    const { placed } = layeredLayout(items, [
      { from: 'a', to: 'b' },
      { from: 'b', to: 'c' },
      { from: 'a', to: 'c' },
    ]);
    expect(placed.a.layer).toBe(0);
    expect(placed.b.layer).toBe(1);
    expect(placed.c.layer).toBe(2);
    expect(placed.d.layer).toBe(0);
    expect(placed.c.y).toBeGreaterThan(placed.b.y);
  });

  it('never overlaps nodes in the same row', () => {
    const { placed } = layeredLayout(items, []);
    const row = Object.values(placed).sort((p, q) => p.x - q.x);
    for (let i = 1; i < row.length; i++) {
      expect(row[i].x).toBeGreaterThanOrEqual(row[i - 1].x + row[i - 1].w);
    }
  });

  it('survives cycles without hanging', () => {
    const { placed } = layeredLayout(items.slice(0, 2), [
      { from: 'a', to: 'b' },
      { from: 'b', to: 'a' },
    ]);
    expect(Object.keys(placed)).toHaveLength(2);
  });
});
