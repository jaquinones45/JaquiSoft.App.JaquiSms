import { Languages } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/app/providers/LocaleProvider';
import { i18n, type SupportedLocale } from '@/lib/i18n';
import { pathForLocale, stripLocale } from '@/lib/routes';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

const locales: SupportedLocale[] = ['es', 'en'];

export function LanguageSelector({ className }: { className?: string }) {
  const { t } = useTranslation('common');
  const locale = useLocale();
  const location = useLocation();
  const navigate = useNavigate();

  const changeLocale = (next: SupportedLocale) => {
    if (next === locale) return;
    const path = stripLocale(location.pathname);
    void i18n.changeLanguage(next);
    navigate(`${pathForLocale(path, next)}${location.search}${location.hash}`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn('gap-1.5 px-2.5', className)}
          title={t('language.label')}
        >
          <Languages aria-hidden="true" />
          <span className="sr-only">{`${t('language.label')}: `}</span>
          <span className="text-xs font-bold">{locale}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup
          value={locale}
          onValueChange={(value) => changeLocale(value as SupportedLocale)}
        >
          {locales.map((value) => (
            <DropdownMenuRadioItem key={value} value={value}>
              {t(`language.${value}`)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
