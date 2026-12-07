import { cn } from '@/lib/utils';

const methodStyles: Record<string, string> = {
  GET: 'bg-success/10 text-success-text border-success/30',
  POST: 'bg-primary/10 text-primary-text border-primary/30',
  PUT: 'bg-warning-accent/10 text-warning border-warning-accent/40',
  DELETE: 'bg-error/10 text-error border-error/30',
};

export function EndpointBadge({
  method,
  path,
  summary,
  className,
}: {
  method: string;
  path: string;
  summary?: string;
  className?: string;
}) {
  return (
    <div className={cn('rounded-lg border border-border bg-surface p-4', className)}>
      <div className="flex flex-wrap items-center gap-2.5">
        <span
          className={cn(
            'rounded-md border px-2 py-0.5 font-mono text-xs font-bold',
            methodStyles[method] ?? 'border-border bg-surface-muted text-foreground',
          )}
        >
          {method}
        </span>
        <code className="font-mono text-sm font-semibold">{path}</code>
      </div>
      {summary ? <p className="mt-2 text-sm text-muted-foreground">{summary}</p> : null}
    </div>
  );
}
