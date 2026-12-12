'use client';

import { Check, ChevronRight, CornerUpRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { cn } from '@/lib/cn';
import { layeredLayout, type LayoutLink } from '@/lib/graph-curriculum';

export type MapItemKind = 'subject' | 'topic' | 'concept' | 'context';
export type MapItemStatus = 'not_started' | 'learning' | 'completed';

export interface MapItem {
  id: string;
  kind: MapItemKind;
  title: string;
  subtitle?: string;
  /** 1-based position shown on subject cards */
  index?: number;
  status?: MapItemStatus;
  /** Completed / total, for subject and topic cards */
  progress?: { done: number; total: number };
}

export interface MapLink extends LayoutLink {
  weight?: number;
}

interface ConceptMapProps {
  items: MapItem[];
  links: MapLink[];
  selectedId?: string | null;
  /** Nodes on the learner's route to the selected concept (rendered Indigo) */
  routeIds?: Set<string>;
  onActivate: (id: string) => void;
  className?: string;
}

const SIZES: Record<MapItemKind, { w: number; h: number }> = {
  subject: { w: 280, h: 124 },
  topic: { w: 248, h: 100 },
  concept: { w: 212, h: 60 },
  context: { w: 188, h: 44 },
};

function edgePath(ax: number, ay: number, bx: number, by: number): string {
  const dy = Math.max(36, Math.abs(by - ay) / 2);
  return `M ${ax} ${ay} C ${ax} ${ay + dy}, ${bx} ${by - dy}, ${bx} ${by}`;
}

function StatusIcon({ status }: { status?: MapItemStatus }) {
  if (status === 'completed') {
    return (
      <span className="bg-primary-600 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white">
        <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
      </span>
    );
  }
  if (status === 'learning') {
    return (
      <span className="border-primary-500 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2">
        <span className="bg-primary-500 h-2 w-2 rounded-full" />
      </span>
    );
  }
  return (
    <span className="h-5 w-5 shrink-0 rounded-full border-2 border-neutral-300 dark:border-neutral-600" />
  );
}

const STATUS_LABEL: Record<MapItemStatus, string> = {
  not_started: 'not started',
  learning: 'in progress',
  completed: 'completed',
};

export function ConceptMap({
  items,
  links,
  selectedId,
  routeIds,
  onActivate,
  className,
}: ConceptMapProps) {
  const [hoverId, setHoverId] = useState<string | null>(null);

  // Scale the whole map down to fit the available width (never up), so nothing is cut off.
  const frameRef = useRef<HTMLDivElement>(null);
  const [frameWidth, setFrameWidth] = useState(0);
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const update = () => setFrameWidth(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const layout = useMemo(
    () =>
      layeredLayout(
        items.map((i) => ({ id: i.id, ...SIZES[i.kind] })),
        links,
        { gapY: 64 },
      ),
    [items, links],
  );

  const focusId = hoverId ?? selectedId ?? null;
  const itemById = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);

  const scale = frameWidth > 0 ? Math.max(0.55, Math.min(1, (frameWidth - 24) / layout.width)) : 1;

  return (
    <div ref={frameRef} className={cn('overflow-auto', className)}>
      <div
        className="mx-auto"
        style={{ width: layout.width * scale, height: layout.height * scale }}
      >
        <div
          className="relative origin-top-left"
          style={{
            width: layout.width,
            height: layout.height,
            transform: `scale(${scale})`,
          }}
        >
          <svg
            width={layout.width}
            height={layout.height}
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
          >
            <defs>
              <marker
                id="arrow-base"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M0 1 L9 5 L0 9 z" className="fill-neutral-400 dark:fill-neutral-600" />
              </marker>
              <marker
                id="arrow-route"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M0 1 L9 5 L0 9 z" className="fill-accent-500" />
              </marker>
            </defs>

            {links.map((l) => {
              const a = layout.placed[l.from];
              const b = layout.placed[l.to];
              if (!a || !b) return null;
              const onRoute =
                !!routeIds &&
                (routeIds.has(l.from) || l.from === selectedId) &&
                (routeIds.has(l.to) || l.to === selectedId) &&
                !!selectedId;
              const touchesFocus = !!focusId && (l.from === focusId || l.to === focusId);
              const dimmed = !!focusId && !onRoute && !touchesFocus;
              return (
                <path
                  key={`${l.from}>${l.to}`}
                  d={edgePath(a.x + a.w / 2, a.y + a.h, b.x + b.w / 2, b.y)}
                  fill="none"
                  strokeLinecap="round"
                  strokeWidth={
                    onRoute ? 3 : touchesFocus ? 2.25 : 1.5 + Math.min(2, (l.weight ?? 1) / 6)
                  }
                  markerEnd={onRoute ? 'url(#arrow-route)' : 'url(#arrow-base)'}
                  className={cn(
                    'transition-opacity',
                    onRoute
                      ? 'stroke-accent-500'
                      : touchesFocus
                        ? 'stroke-primary-500'
                        : 'stroke-neutral-300 dark:stroke-neutral-700',
                    dimmed ? 'opacity-30' : !onRoute && !touchesFocus && 'opacity-70',
                  )}
                />
              );
            })}
          </svg>

          {items.map((item) => {
            const p = layout.placed[item.id];
            if (!p) return null;
            const selected = item.id === selectedId;
            const onRoute = !!routeIds?.has(item.id);
            const common = {
              style: { left: p.x, top: p.y, width: p.w, height: p.h } as const,
              onClick: () => onActivate(item.id),
              onMouseEnter: () => setHoverId(item.id),
              onMouseLeave: () => setHoverId(null),
              onFocus: () => setHoverId(item.id),
              onBlur: () => setHoverId(null),
            };
            const focusRing =
              'focus-visible:ring-primary-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-50 dark:focus-visible:ring-offset-neutral-950';

            if (item.kind === 'subject' || item.kind === 'topic') {
              const pct = item.progress?.total
                ? Math.round((item.progress.done / item.progress.total) * 100)
                : 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  {...common}
                  aria-label={`${item.title}. ${item.subtitle ?? ''} Open.`}
                  className={cn(
                    'hover:border-primary-400 group absolute flex flex-col justify-between rounded-2xl border bg-white p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md motion-reduce:hover:translate-y-0 dark:bg-neutral-900',
                    'border-neutral-200 dark:border-neutral-700',
                    focusRing,
                  )}
                >
                  <div className="flex items-start gap-3">
                    {item.index !== undefined && (
                      <span className="bg-primary-600 font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white">
                        {item.index}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          'font-display line-clamp-2 font-semibold leading-snug text-neutral-950 dark:text-neutral-50',
                          item.kind === 'subject' ? 'text-base' : 'text-[15px]',
                        )}
                      >
                        {item.title}
                      </p>
                      {item.subtitle && (
                        <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                          {item.subtitle}
                        </p>
                      )}
                    </div>
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                  <div
                    className="h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800"
                    role="progressbar"
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${pct}% complete`}
                  >
                    <div
                      className="bg-primary-600 dark:bg-primary-400 h-full rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            }

            if (item.kind === 'context') {
              return (
                <button
                  key={item.id}
                  type="button"
                  {...common}
                  aria-label={`Related concept in another topic: ${item.title}. Go to it.`}
                  className={cn(
                    'hover:border-primary-400 absolute flex items-center gap-2 rounded-xl border border-dashed border-neutral-300 bg-transparent px-3 text-left text-xs text-neutral-500 transition-colors hover:text-neutral-900 dark:border-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-100',
                    focusRing,
                  )}
                >
                  <CornerUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="line-clamp-2">{item.title}</span>
                </button>
              );
            }

            // concept
            return (
              <button
                key={item.id}
                type="button"
                {...common}
                aria-pressed={selected}
                aria-label={`${item.title}, ${STATUS_LABEL[item.status ?? 'not_started']}`}
                className={cn(
                  'absolute flex items-center gap-3 rounded-xl border-2 px-3 text-left transition-all',
                  selected
                    ? 'bg-accent-500 border-accent-500 text-neutral-950 shadow-md'
                    : onRoute
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-950 text-neutral-900 dark:text-neutral-50'
                      : 'hover:border-primary-400 border-neutral-200 bg-white text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100',
                  focusRing,
                )}
              >
                {selected ? (
                  <span className="h-5 w-5 shrink-0 rounded-full border-2 border-neutral-950" />
                ) : (
                  <StatusIcon status={itemById.get(item.id)?.status} />
                )}
                <span className="line-clamp-2 text-[13px] font-medium leading-snug">
                  {item.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
