import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
  {
    variants: {
      variant: {
        primary: 'border-primary/30 bg-primary/10 text-primary-text',
        neutral: 'border-border bg-surface-muted text-muted-foreground',
        success: 'border-success/30 bg-success/10 text-success-text',
        warning: 'border-warning-accent/40 bg-warning-accent/10 text-warning',
        error: 'border-error/30 bg-error/10 text-error',
        outline: 'border-border-strong bg-transparent text-foreground',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
