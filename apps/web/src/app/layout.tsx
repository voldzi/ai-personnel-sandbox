import type { Metadata } from 'next';
import './globals.css';
import { AppShell } from '../components/ui';

export const metadata: Metadata = {
  title: 'AI Personnel Sandbox',
  description: 'Demo analytika nad deterministickými syntetickými personálními daty.'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="cs">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
