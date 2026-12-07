import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Download, Menu } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/app/providers/LocaleProvider';
import { Logo } from '@/components/layout/logo';
import { ThemeSelector } from '@/components/layout/theme-selector';
import { LanguageSelector } from '@/components/layout/language-selector';
import { MobileMenu } from '@/components/layout/mobile-menu';
import { Button } from '@/components/ui/button';
import { pathForLocale } from '@/lib/routes';
import { cn } from '@/lib/utils';

export function Navbar() {
  const { t } = useTranslation('common');
  const locale = useLocale();
  const [menuOpen, setMenuOpen] = useState(false);
  const home = pathForLocale('/', locale);

  const links = [
    { key: 'features', to: `${home}#features`, label: t('nav.features') },
    { key: 'how', to: `${home}#how-it-works`, label: t('nav.how') },
    { key: 'integrations', to: pathForLocale('/integrations', locale), label: t('nav.integrations') },
    { key: 'docs', to: pathForLocale('/docs', locale), label: t('nav.docs') },
    { key: 'faq', to: pathForLocale('/faq', locale), label: t('nav.faq') },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <nav
        aria-label={t('brand.product')}
        className="container-page flex h-16 items-center justify-between gap-3"
      >
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <li key={link.key}>
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    'rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
                    isActive && 'text-foreground',
                  )
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1">
          <LanguageSelector />
          <ThemeSelector />
          <Button asChild size="sm" className="ml-2 hidden sm:inline-flex">
            <Link to={pathForLocale('/download', locale)}>
              <Download aria-hidden="true" />
              {t('nav.download')}
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label={t('nav.menu')}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu aria-hidden="true" />
          </Button>
        </div>
      </nav>

      <MobileMenu open={menuOpen} onOpenChange={setMenuOpen} links={links} />
    </header>
  );
}
