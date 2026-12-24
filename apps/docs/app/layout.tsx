import '@/styles/tailwind.css';
import type { Metadata } from 'next';
import type { FC, ReactNode } from 'react';

import { ThemeProvider } from '@/components/ui/theme-provider';

export const metadata: Metadata = {
  description:
    'React controls for Surge Studio creative tools, available through npm and the shadcn registry.',
  metadataBase: new URL('https://spark.surge.studio'),
  title: {
    default: 'Spark',
    template: '%s // Spark',
  },
};

const Layout: FC<{
  readonly children: ReactNode;
}> = ({ children }) => (
  <html lang="en" suppressHydrationWarning>
    <body className="bg-background text-foreground min-h-dvh font-sans">
      <ThemeProvider>
        <div className="isolate">{children}</div>
      </ThemeProvider>
    </body>
  </html>
);

export default Layout;
