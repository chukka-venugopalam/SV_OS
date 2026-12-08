import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'SV-OS — Silicon Valley Learning OS',
    short_name: 'SV-OS',
    description: 'A knowledge graph of computer science, mapped to the tech careers it leads to.',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#0a0d1f',
    theme_color: '#3f46d6',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}
