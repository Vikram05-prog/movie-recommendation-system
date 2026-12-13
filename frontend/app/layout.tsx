import type { Metadata, Viewport } from 'next';
import './globals.css';
import PwaSupport from './pwa-support';

export const metadata: Metadata = {
  title: 'CineVerse — Find your next obsession',
  description: 'Discover films, explore genres, save your watchlist, and find your next movie night.',
  applicationName: 'CineVerse',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'CineVerse' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: '#08090c',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}<PwaSupport /></body></html>;
}
