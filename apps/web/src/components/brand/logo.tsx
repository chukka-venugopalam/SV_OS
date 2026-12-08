import Link from 'next/link';

import { cn } from '@/lib/cn';

/**
 * SV-OS mark: a learning route — start node, waypoint, destination.
 * Indigo tile (30%) carries the route; the destination is the single Ember (10%) point.
 */
export function LogoMark({ className, size = 32 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label="SV-OS"
      className={cn('shrink-0', className)}
    >
      <rect width="32" height="32" rx="9" fill="#3f46d6" />
      <path
        d="M8.5 23 L15 14.5 L23.5 8.5"
        stroke="#ffffff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="8.5" cy="23" r="2.6" fill="#ffffff" />
      <circle cx="15" cy="14.5" r="2.6" fill="#ffffff" />
      <circle cx="23.5" cy="8.5" r="3.6" fill="#ff6224" />
    </svg>
  );
}

interface LogoProps {
  href?: string;
  /** Hide the wordmark (used when the sidebar is collapsed). */
  markOnly?: boolean;
  size?: number;
  className?: string;
}

export function Logo({ href = '/', markOnly = false, size = 32, className }: LogoProps) {
  return (
    <Link
      href={href}
      aria-label="SV-OS home"
      className={cn(
        'focus-visible:ring-primary-500 inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2',
        className,
      )}
    >
      <LogoMark size={size} />
      {!markOnly && (
        <span className="font-display text-lg font-bold tracking-tight text-neutral-950 dark:text-neutral-50">
          SV-OS
        </span>
      )}
    </Link>
  );
}
