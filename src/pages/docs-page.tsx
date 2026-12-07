import { DocsLayout } from '@/components/documentation/docs-layout';
import type { DocPageId } from '@/lib/routes';

export function DocsPage({ pageId }: { pageId: DocPageId }) {
  return <DocsLayout pageId={pageId} />;
}
