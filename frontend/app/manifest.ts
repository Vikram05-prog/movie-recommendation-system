import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'CineVerse — Movie Discovery',
    short_name: 'CineVerse',
    description: 'Discover films, explore genres, and build your movie watchlist.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#08090c',
    theme_color: '#08090c',
    orientation: 'portrait-primary',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' }
    ]
  };
}
