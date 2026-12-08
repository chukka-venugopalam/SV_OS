'use client';

import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { type ReactNode, useState } from 'react';

import { getErrorInfo } from '@/lib/api-client';
import { useToast } from '@/providers/toast-provider';

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      /** Shown as a success toast when the mutation succeeds. */
      successMessage?: string;
      /** Set when the caller shows its own feedback (inline form errors, page toasts). */
      silent?: boolean;
    };
  }
}

export function ReactQueryProvider({ children }: { children: ReactNode }) {
  const { addToast } = useToast();

  const [queryClient] = useState(
    () =>
      new QueryClient({
        mutationCache: new MutationCache({
          // Every action gets a response: errors always surface, successes when a message is set.
          onError: (error, _variables, _context, mutation) => {
            if (mutation.meta?.silent) return;
            addToast(getErrorInfo(error).message, 'error');
          },
          onSuccess: (_data, _variables, _context, mutation) => {
            const message = mutation.meta?.successMessage;
            if (message && !mutation.meta?.silent) addToast(message, 'success');
          },
        }),
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000, // 5 minutes
            gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
            retry: 2,
            retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30_000),
            refetchOnWindowFocus: false,
            refetchOnReconnect: true,
          },
          mutations: {
            retry: 0,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV !== 'production' && (
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" position="left" />
      )}
    </QueryClientProvider>
  );
}
