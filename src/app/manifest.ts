import type { MetadataRoute } from 'next';
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Gurkha Automotive Management',
    short_name: 'Gurkha',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#f5f6f4',
    theme_color: '#173D2B',
    icons: [
      { src: '/icon?size=192', sizes: '192x192', type: 'image/png' },
      { src: '/icon?size=512', sizes: '512x512', type: 'image/png' },
    ],
  };
}
