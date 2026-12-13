import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CineVerse — Find your next obsession',
  description: 'Discover films, explore genres, save your watchlist, and find your next movie night.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
