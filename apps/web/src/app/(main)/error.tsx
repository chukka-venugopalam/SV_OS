'use client';

import { Button } from '@sv-os/ui';
import { RotateCcw, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';

export default function MainError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Page error:', error);
  }, [error]);

  return (
    <div
      role="alert"
      className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-5 p-8 text-center"
    >
      <div className="bg-error-100 text-error-600 dark:bg-error-900/30 dark:text-error-400 flex h-14 w-14 items-center justify-center rounded-full">
        <TriangleAlert className="h-7 w-7" aria-hidden="true" />
      </div>
      <div className="space-y-2">
        <h1 className="font-display text-2xl font-bold">This page could not load</h1>
        <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          Something failed while loading your data. Your progress is safe. Try again, or head back
          to your dashboard.
        </p>
        {error.digest && (
          <p className="font-mono text-xs text-neutral-500">Reference: {error.digest}</p>
        )}
      </div>
      <div className="flex gap-3">
        <Button variant="accent" onClick={reset}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Try again
        </Button>
        <Button variant="outline" asChild>
          <Link href="/dashboard">Go to dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
