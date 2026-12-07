import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
  align = 'left',
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
  align?: 'left' | 'center';
  className?: string;
}) {
  return (
    <header
      className={cn(
        'border-b border-border pb-8',
        align === 'center' && 'mx-auto max-w-3xl text-center',
        className,
      )}
    >
      {eyebrow ? (
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-text">{eyebrow}</p>
      ) : null}
      <h1 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">{title}</h1>
      {description ? (
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
      {children ? <div className="mt-6">{children}</div> : null}
    </header>
  );
}
