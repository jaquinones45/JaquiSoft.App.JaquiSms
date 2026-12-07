import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Link } from 'react-router-dom';
import { Download, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/app/providers/LocaleProvider';
import { Button } from '@/components/ui/button';
import { pathForLocale } from '@/lib/routes';

interface MobileMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  links: { key: string; to: string; label: string }[];
}

export function MobileMenu({ open, onOpenChange, links }: MobileMenuProps) {
  const { t } = useTranslation('common');
  const locale = useLocale();

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#070b15]/60 backdrop-blur-sm" />
        <DialogPrimitive.Content
          id="mobile-menu"
          aria-describedby={undefined}
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col border-l border-border bg-background p-6 shadow-lift"
        >
          <div className="flex items-center justify-between">
            <DialogPrimitive.Title className="font-display text-lg font-bold">
              {t('brand.product')}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <Button variant="ghost" size="icon" aria-label={t('nav.close')}>
                <X aria-hidden="true" />
              </Button>
            </DialogPrimitive.Close>
          </div>

          <ul className="mt-8 flex flex-col gap-1">
            {links.map((link) => (
              <li key={link.key}>
                <Link
                  to={link.to}
                  onClick={() => onOpenChange(false)}
                  className="block rounded-lg px-3 py-3 font-display text-base font-semibold hover:bg-surface-muted"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-auto flex flex-col gap-3 pt-8">
            <Button asChild size="lg">
              <Link to={pathForLocale('/download', locale)} onClick={() => onOpenChange(false)}>
                <Download aria-hidden="true" />
                {t('nav.download')}
              </Link>
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
