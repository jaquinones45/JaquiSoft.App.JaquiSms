import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/app/providers/LocaleProvider';
import type { ReleaseManifest } from '@/schemas/release';

export function ReleaseNotes({ release }: { release: ReleaseManifest }) {
  const { t } = useTranslation(['downloads', 'common']);
  const locale = useLocale();
  const notes = release.releaseNotes[locale] ?? release.releaseNotes.es;

  return (
    <section aria-labelledby="release-notes-title">
      <h2
        id="release-notes-title"
        className="flex items-center gap-2 font-display text-lg font-semibold"
      >
        <Sparkles aria-hidden="true" className="size-4 text-primary-text" />
        {t('downloads:notes.title')}
      </h2>
      {notes.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {notes.map((note) => (
            <li key={note} className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground">
              <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
              {note}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">{t('common:release.notesEmpty')}</p>
      )}
    </section>
  );
}
