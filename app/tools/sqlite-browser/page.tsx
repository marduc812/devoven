import type { Metadata } from 'next';
import { SqliteBrowser } from '@/Components/Functions/SqliteBrowserTools';
import { toolMetadata } from '@/lib/seo';

export const metadata: Metadata = toolMetadata('/tools/sqlite-browser', {
  title: 'SQLite Browser | DevOven',
  description: 'Open a local SQLite database, browse tables and views, and run read-only SQL in your browser.',
});

export default function Page() {
  return <SqliteBrowser />;
}
