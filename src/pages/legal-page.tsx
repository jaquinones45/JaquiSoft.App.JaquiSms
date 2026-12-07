import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/components/layout/page-header';
import { Alert } from '@/components/ui/alert';
import { DocBlocks } from '@/components/documentation/doc-blocks';
import type { DocBlock } from '@/types/content';

export function LegalPage({ document }: { document: 'privacy' | 'terms' }) {
  const { t } = useTranslation('legal');
  const content = t(document, { returnObjects: true }) as {
    title: string;
    subtitle: string;
    blocks: DocBlock[];
  };

  return (
    <div className="container-page py-10 lg:py-14">
      <div className="mx-auto max-w-3xl">
        <Alert variant="warning" className="mb-6">
          <p className="font-display font-semibold text-foreground">{t('banner.title')}</p>
          <p>{t('banner.text')}</p>
        </Alert>

        <PageHeader title={content.title} description={content.subtitle}>
          <p className="text-xs text-muted-foreground">{t('updated')}</p>
        </PageHeader>

        <div className="mt-8">
          <DocBlocks blocks={content.blocks} />
        </div>
      </div>
    </div>
  );
}
