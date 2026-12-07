import { MessageCircleQuestion } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/components/layout/page-header';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export function FaqPage() {
  const { t } = useTranslation('faq');
  const items = t('items', { returnObjects: true }) as Array<{ q: string; a: string }>;

  return (
    <div className="container-page py-10 lg:py-14">
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} description={t('subtitle')} />

      <div className="mx-auto mt-8 max-w-3xl">
        <div className="surface-card px-6">
          <Accordion type="single" collapsible>
            {items.map((item, index) => (
              <AccordionItem key={item.q} value={`item-${index}`}>
                <AccordionTrigger>
                  <span className="flex items-start gap-3">
                    <MessageCircleQuestion
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-primary-text"
                    />
                    {item.q}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pl-7">{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </div>
  );
}
