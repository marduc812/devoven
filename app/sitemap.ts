import { menu } from '@/menu';

interface SitemapEntry {
  url: string;
  changeFrequency?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
}

export default function sitemap(): SitemapEntry[] {
  const baseUrl = 'https://www.devoven.com';
  const defaultChangeFreq: SitemapEntry['changeFrequency'] = 'monthly';
  const defaultPriority = 0.5;

  // No lastModified: stamping every URL with the build time is not true, and
  // Google only uses lastmod from sitemaps where it proves accurate.
  const sitemapEntries: SitemapEntry[] = menu.flatMap(group =>
    group.links.map(link => ({
      url: `${baseUrl}${link.link}`,
      changeFrequency: link.tag === 'popular' ? 'weekly' : defaultChangeFreq,
      priority: link.tag === 'popular' ? 0.8 : defaultPriority,
    }))
  );

  const baseUrlEntry: SitemapEntry = {
    url: baseUrl,
    changeFrequency: 'yearly',
    priority: 1,
  };

  return [baseUrlEntry, ...sitemapEntries];
}
