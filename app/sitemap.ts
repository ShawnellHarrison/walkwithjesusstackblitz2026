import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://movewithgrace.app';
  const now = new Date();

  return [
    { url: baseUrl, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/login`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/signup`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/dashboard`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/move`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/reflect`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/prayer`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/prayer-wall`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/community`, lastModified: now, changeFrequency: 'daily', priority: 0.7 },
    { url: `${baseUrl}/premium`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
  ];
}
