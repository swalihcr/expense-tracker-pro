import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Expense Tracker | വരവ്-ചെലവ് കണക്ക്',
  description: 'Smart bilingual expense & budget tracker built with Next.js and TypeScript',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ml" data-theme="dark" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
