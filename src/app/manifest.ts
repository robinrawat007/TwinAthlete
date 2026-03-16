import { MetadataRoute } from 'next'
 
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'TwinAthlete',
    short_name: 'TwinAthlete',
    description: 'Talk to any athlete in history — built from their real public record.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0F172A',
    theme_color: '#0EA5E9',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  }
}
