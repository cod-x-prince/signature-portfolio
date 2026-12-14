import type { APIRoute } from 'astro';
import { portfolioWork } from '../content/work';

export const GET: APIRoute = ({ site }) => {
  const baseUrl = site ?? new URL('https://parmbeersingh.vercel.app');
  const paths = ['/', '/work', ...portfolioWork.map((item) => `/work/${item.id}`)];

  const urls = paths
    .map(
      (path) => `  <url>
    <loc>${new URL(path, baseUrl).toString()}</loc>
  </url>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
