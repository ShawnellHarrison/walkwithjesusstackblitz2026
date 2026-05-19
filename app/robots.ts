import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/login', '/signup', '/premium', '/prayer-wall', '/community'],
        disallow: ['/dashboard', '/move', '/reflect', '/prayer', '/profile', '/settings'],
      },
    ],
    sitemap: 'https://movewithgrace.app/sitemap.xml',
    host: 'https://movewithgrace.app',
  };
}
