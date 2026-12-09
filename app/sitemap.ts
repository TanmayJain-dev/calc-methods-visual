import type { MetadataRoute } from 'next';

/**
 * Generates /sitemap.xml listing all indexable routes for Google Search Console.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://calcmethods.vercel.app';
  const lastModified = new Date();

  return [
    {
      url: baseUrl,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${baseUrl}/studio`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
  ];
}
