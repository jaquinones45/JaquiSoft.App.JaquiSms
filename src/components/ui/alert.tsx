import * as React from 'react';
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const alertVariants = cva('flex gap-3 rounded-lg border p-4 text-sm [&_svg]:size-5 [&_svg]:shrink-0', {
  variants: {
    variant: {
      info: 'border-primary/25 bg-primary/5 text-foreground [&_svg]:text-primary-text',
      success: 'border-success/30 bg-success/5 text-foreground [&_svg]:text-success-text',
      warning: 'border-warning-accent/40 bg-warning-accent/10 text-foreground [&_svg]:text-warning',
      error: 'border-error/30 bg-error/5 text-foreground [&_svg]:text-error',
    },
  },
  defaultVariants: { variant: 'info' },
});

const icons = {
  info: Info,
  success: CheckCircle2,
  warning: TriangleAlert,
  error: AlertCircle,
};

export interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertVariants> {
  hideIcon?: boolean;
}

export function Alert({ className, variant = 'info', hideIcon, children, ...props }: AlertProps) {
  const Icon = icons[variant ?? 'info'];
  return (
    <div role="note" className={cn(alertVariants({ variant }), className)} {...props}>
      {hideIcon ? null : <Icon aria-hidden="true" />}
      <div className="min-w-0 space-y-1 leading-relaxed">{children}</div>
    </div>
  );
}
