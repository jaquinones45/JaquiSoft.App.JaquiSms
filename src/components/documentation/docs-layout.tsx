import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/app/providers/LocaleProvider';
import { DocBlocks, slugify } from '@/components/documentation/doc-blocks';
import { Badge } from '@/components/ui/badge';
import {
  DOC_NAV_KEYS,
  DOC_PAGE_IDS,
  DOC_PAGE_PATHS,
  pathForLocale,
  stripLocale,
  type DocPageId,
} from '@/lib/routes';
import type { DocPageContent } from '@/types/content';
import { cn } from '@/lib/utils';

export function DocsLayout({ pageId }: { pageId: DocPageId }) {
  const { t } = useTranslation('docs');
  const locale = useLocale();
  const location = useLocation();
  const [query, setQuery] = useState('');

  const pageKeys = DOC_PAGE_IDS.map((id) => ({
    id,
    path: pathForLocale(DOC_PAGE_PATHS[id], locale),
    label: t(`nav.${DOC_NAV_KEYS[id]}`),
    title: t(`pages.${DOC_NAV_KEYS[id]}.title`),
  }));

  const currentPath = stripLocale(location.pathname);
  const filtered = query
    ? pageKeys.filter((page) =>
        `${page.label} ${page.title}`.toLowerCase().includes(query.toLowerCase()),
      )
    : pageKeys;

  const content = t(`pages.${DOC_NAV_KEYS[pageId]}`, { returnObjects: true }) as DocPageContent;
  const currentIndex = DOC_PAGE_IDS.indexOf(pageId);
  const previous = currentIndex > 0 ? pageKeys[currentIndex - 1] : null;
  const next = currentIndex < pageKeys.length - 1 ? pageKeys[currentIndex + 1] : null;

  const toc = useMemo(
    () =>
      content.blocks
        .filter(
          (block): block is { type: 'h2' | 'h3'; text: string } =>
            block.type === 'h2' || block.type === 'h3',
        )
        .map((block) => ({ id: slugify(block.text), text: block.text, level: block.type })),
    [content],
  );

  return (
    <div className="container-page py-10 lg:py-14">
      <div className="gap-10 lg:grid lg:grid-cols-[230px_minmax(0,1fr)] xl:grid-cols-[230px_minmax(0,1fr)_190px]">
        <aside aria-label={t('layout.overview')} className="mb-8 lg:mb-0">
          <div className="lg:sticky lg:top-24">
            <label className="relative block">
              <span className="sr-only">{t('layout.searchLabel')}</span>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('layout.searchPlaceholder')}
                className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>

            <nav aria-label={t('layout.overview')} className="mt-4">
              {filtered.length === 0 ? (
                <p className="px-2 text-sm text-muted-foreground">{t('layout.noResults')}</p>
              ) : (
                <ul className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:pb-0">
                  {filtered.map((page) => {
                    const active = page.path === pathForLocale(currentPath, locale);
                    return (
                      <li key={page.id} className="shrink-0 lg:shrink">
                        <Link
                          to={page.path}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'block whitespace-nowrap rounded-md px-3 py-2 text-sm transition-colors lg:whitespace-normal',
                            active
                              ? 'bg-primary/10 font-semibold text-primary-text'
                              : 'text-muted-foreground hover:bg-surface-muted hover:text-foreground',
                          )}
                        >
                          {page.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </nav>

            <div className="mt-4 hidden rounded-lg border border-border bg-surface p-3 text-xs text-muted-foreground lg:block">
              <p className="flex items-center gap-1.5 font-semibold text-foreground">
                <BookOpen aria-hidden="true" className="size-3.5 text-primary-text" />
                {t('layout.badge')}
              </p>
              <p className="mt-1.5">{t('layout.updated')}</p>
            </div>
          </div>
        </aside>

        <article className="min-w-0">
          <header className="border-b border-border pb-6">
            <Badge variant="primary">{t('layout.badge')}</Badge>
            <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">{content.title}</h1>
            <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
              {content.description}
            </p>
          </header>

          <div className="mt-8">
            <DocBlocks blocks={content.blocks} />
          </div>

          <nav aria-label={t('layout.onThisPage')} className="mt-12 grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
            {previous ? (
              <Link
                to={previous.path}
                className="group rounded-lg border border-border p-4 transition-colors hover:border-primary/40 hover:bg-surface"
              >
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <ArrowLeft aria-hidden="true" className="size-3.5" />
                  {t('layout.previous')}
                </span>
                <span className="mt-1 block font-display text-sm font-semibold group-hover:text-primary-text">
                  {previous.label}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                to={next.path}
                className="group rounded-lg border border-border p-4 text-right transition-colors hover:border-primary/40 hover:bg-surface sm:col-start-2"
              >
                <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                  {t('layout.next')}
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </span>
                <span className="mt-1 block font-display text-sm font-semibold group-hover:text-primary-text">
                  {next.label}
                </span>
              </Link>
            ) : null}
          </nav>
        </article>

        {toc.length > 0 ? (
          <aside aria-label={t('layout.onThisPage')} className="hidden xl:block">
            <div className="sticky top-24">
              <p className="font-display text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t('layout.onThisPage')}
              </p>
              <ul className="mt-3 space-y-1.5 border-l border-border">
                {toc.map((item) => (
                  <li key={item.id} className={item.level === 'h3' ? 'pl-4' : ''}>
                    <a
                      href={`#${item.id}`}
                      className="-ml-px block border-l border-transparent pl-3 text-xs leading-relaxed text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
                    >
                      {item.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
