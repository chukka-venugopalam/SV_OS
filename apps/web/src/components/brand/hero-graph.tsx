/**
 * Hero illustration: a slice of the real knowledge graph with one learning route
 * drawn from "Binary" to a career. The route (Ember) draws once on load; everything
 * else is static. Server component — pure SVG + CSS.
 */

interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
  route?: number; // position along the route, 0 = start
}

const NODES: GraphNode[] = [
  { id: 'binary', label: 'Binary', x: 70, y: 372, route: 0 },
  { id: 'arrays', label: 'Arrays', x: 150, y: 288, route: 1 },
  { id: 'hash', label: 'Hash tables', x: 262, y: 300, route: 2 },
  { id: 'http', label: 'HTTP', x: 306, y: 200, route: 3 },
  { id: 'rest', label: 'REST APIs', x: 388, y: 134, route: 4 },
  { id: 'career', label: 'Backend Engineer', x: 438, y: 58, route: 5 },
  { id: 'recursion', label: 'Recursion', x: 62, y: 236 },
  { id: 'sorting', label: 'Sorting', x: 150, y: 164 },
  { id: 'trees', label: 'Trees', x: 196, y: 388 },
  { id: 'graphs', label: 'Graphs', x: 356, y: 350 },
  { id: 'os', label: 'Operating systems', x: 452, y: 262 },
  { id: 'networks', label: 'Networks', x: 236, y: 92 },
];

const FAINT_EDGES: [string, string][] = [
  ['binary', 'recursion'],
  ['recursion', 'sorting'],
  ['arrays', 'sorting'],
  ['arrays', 'trees'],
  ['trees', 'graphs'],
  ['hash', 'graphs'],
  ['hash', 'trees'],
  ['sorting', 'networks'],
  ['networks', 'http'],
  ['http', 'os'],
  ['graphs', 'os'],
  ['networks', 'rest'],
];

const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));
const ROUTE = NODES.filter((n) => n.route !== undefined).sort(
  (a, b) => (a.route ?? 0) - (b.route ?? 0),
);

export function HeroGraph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 540 440"
      role="img"
      aria-label="A learning route through the knowledge graph: Binary, Arrays, Hash tables, HTTP, REST APIs, ending at Backend Engineer."
      className={className}
    >
      {/* Context edges */}
      {FAINT_EDGES.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          x1={byId[a].x}
          y1={byId[a].y}
          x2={byId[b].x}
          y2={byId[b].y}
          className="stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1.5"
        />
      ))}

      {/* Context nodes */}
      {NODES.filter((n) => n.route === undefined).map((n) => (
        <g key={n.id}>
          <circle cx={n.x} cy={n.y} r="7" className="fill-neutral-200 dark:fill-neutral-800" />
          <text
            paintOrder="stroke"
            strokeWidth="5"
            strokeLinejoin="round"
            x={n.x}
            y={n.y + 24}
            textAnchor="middle"
            className="fill-neutral-500 stroke-neutral-100 text-[13px] dark:fill-neutral-400 dark:stroke-neutral-900"
          >
            {n.label}
          </text>
        </g>
      ))}

      {/* The route */}
      {ROUTE.slice(1).map((n, i) => {
        const prev = ROUTE[i];
        return (
          <line
            key={`r-${prev.id}-${n.id}`}
            x1={prev.x}
            y1={prev.y}
            x2={n.x}
            y2={n.y}
            pathLength={1}
            className="route-edge stroke-accent-500"
            strokeWidth="3.5"
            strokeLinecap="round"
            style={{ ['--d' as string]: `${0.5 + i * 0.55}s` }}
          />
        );
      })}

      {ROUTE.map((n, i) => {
        const isEnd = i === ROUTE.length - 1;
        return (
          <g
            key={n.id}
            className="route-node"
            style={{ ['--d' as string]: `${i === 0 ? 0.2 : 0.5 + (i - 1) * 0.55 + 0.45}s` }}
          >
            {isEnd ? (
              <>
                <circle cx={n.x} cy={n.y} r="17" className="fill-accent-500/20" />
                <circle cx={n.x} cy={n.y} r="10" className="fill-accent-500" />
              </>
            ) : (
              <circle
                cx={n.x}
                cy={n.y}
                r="9"
                className="fill-primary-600 dark:fill-primary-400 stroke-neutral-50 dark:stroke-neutral-950"
                strokeWidth="3"
              />
            )}
            <text
              paintOrder="stroke"
              strokeWidth="5"
              strokeLinejoin="round"
              x={isEnd ? n.x - 24 : n.x}
              y={isEnd ? n.y + 5 : n.y + 28}
              textAnchor={isEnd ? 'end' : 'middle'}
              className={
                isEnd
                  ? 'font-display fill-neutral-950 stroke-neutral-100 text-[16px] font-bold dark:fill-neutral-50 dark:stroke-neutral-900'
                  : 'fill-neutral-800 stroke-neutral-100 text-[14px] font-medium dark:fill-neutral-100 dark:stroke-neutral-900'
              }
            >
              {n.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
