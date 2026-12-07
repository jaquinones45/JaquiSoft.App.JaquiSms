import { Check, Copy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCopy } from '@/hooks/useCopy';
import { cn } from '@/lib/utils';

export function ChecksumVerification({ sha256, className }: { sha256: string; className?: string }) {
  const { t } = useTranslation('common');
  const { copied, copy } = useCopy();

  return (
    <div
      className={cn(
        'flex items-start gap-2 rounded-lg border border-border bg-surface-muted p-2.5',
        className,
      )}
    >
      <code className="min-w-0 flex-1 break-all font-mono text-[11px] leading-relaxed text-foreground sm:text-xs">
        {sha256}
      </code>
      <button
        type="button"
        onClick={() => void copy(sha256)}
        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border bg-surface px-2 py-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={copied ? t('actions.copied') : t('actions.copyChecksum')}
      >
        {copied ? (
          <Check aria-hidden="true" className="size-3.5 text-success-text" />
        ) : (
          <Copy aria-hidden="true" className="size-3.5" />
        )}
        {copied ? t('actions.copied') : t('actions.copy')}
      </button>
    </div>
  );
}
