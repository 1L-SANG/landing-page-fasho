import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';
import documents from '../../content/legal/manifest.json';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL },
    ...documents.map((document) => ({ url: `${SITE_URL}${document.path}` })),
  ];
}
