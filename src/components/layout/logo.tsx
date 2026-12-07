import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/app/providers/LocaleProvider';
import { pathForLocale } from '@/lib/routes';
import { cn } from '@/lib/utils';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      role="img"
      aria-hidden="true"
      className={cn('size-8', className)}
      focusable="false"
    >
      <defs>
        <linearGradient id="logo-gradient" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7C74FF" />
          <stop offset="1" stopColor="#635BFF" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#logo-gradient)" />
      <path
        d="M8 10.5A2.5 2.5 0 0 1 10.5 8h11A2.5 2.5 0 0 1 24 10.5v8a2.5 2.5 0 0 1-2.5 2.5H14l-4.6 3.6a.7.7 0 0 1-1.1-.56V21A2.5 2.5 0 0 1 8 18.5v-8Z"
        fill="#FFFFFF"
      />
      <rect x="11" y="12" width="6" height="1.8" rx="0.9" fill="#635BFF" />
      <rect x="11" y="15.4" width="10" height="1.8" rx="0.9" fill="#635BFF" opacity="0.65" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  const { t } = useTranslation('common');
  const locale = useLocale();

  return (
    <Link
      to={pathForLocale('/', locale)}
      className={cn(
        'group inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className,
      )}
      aria-label={`${t('brand.name')} — ${t('nav.home')}`}
    >
      <LogoMark className="size-9 transition-transform duration-200 group-hover:-rotate-3" />
      <span className="font-display text-lg font-bold tracking-tight">
        Jaqui<span className="text-primary-text">SMS</span>
      </span>
    </Link>
  );
}
