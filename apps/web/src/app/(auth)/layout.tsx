import type { ReactNode } from 'react';

import { Logo } from '@/components/brand/logo';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate flex min-h-screen items-center justify-center bg-neutral-50 p-4 dark:bg-neutral-950">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo size={36} />
        </div>
        {children}
      </div>
    </div>
  );
}
