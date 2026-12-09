import type { MetadataRoute } from 'next';

/**
 * Generates /robots.txt so Google and other search engines crawl and index CalcMethods.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/stats', '/api/'],
      },
    ],
    sitemap: 'https://calcmethods.vercel.app/sitemap.xml',
    host: 'https://calcmethods.vercel.app',
  };
}
