import { TooltipProvider } from '@sv-os/ui';
import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from 'next/font/google';

import { ErrorBoundary } from '@/components/shared/error-boundary';
import { SkipNavigation } from '@/components/shared/skip-nav';
import {
  AuthProvider,
  ThemeProvider,
  CommandProvider,
  ModalProvider,
  ToastProvider,
  GraphProvider,
} from '@/providers';
import { ReactQueryProvider } from '@/providers/react-query-provider';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-bricolage',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f7fb' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0d1f' },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://sv-os-web.vercel.app'),
  title: {
    template: '%s | SV-OS',
    default: 'SV-OS — Silicon Valley Learning OS',
  },
  description:
    'An interactive knowledge graph that maps Computer Science concepts, technologies, projects, and careers. Learn what to study next and why.',
  keywords: ['computer science', 'knowledge graph', 'learning', 'programming', 'career roadmap'],
  authors: [{ name: 'SV-OS Team' }],
  openGraph: {
    title: 'SV-OS — Silicon Valley Learning OS',
    description:
      'An interactive knowledge graph that maps Computer Science concepts, technologies, projects, and careers.',
    type: 'website',
    siteName: 'SV-OS',
  },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${bricolage.variable} ${jetbrainsMono.variable} min-h-screen bg-neutral-50 font-sans text-neutral-900 antialiased dark:bg-neutral-950 dark:text-neutral-100`}
      >
        <ThemeProvider>
          <ToastProvider>
            <ReactQueryProvider>
              <AuthProvider>
                <TooltipProvider>
                  <ModalProvider>
                    <CommandProvider>
                      <GraphProvider>
                        <SkipNavigation />
                        <ErrorBoundary>{children}</ErrorBoundary>
                      </GraphProvider>
                    </CommandProvider>
                  </ModalProvider>
                </TooltipProvider>
              </AuthProvider>
            </ReactQueryProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
