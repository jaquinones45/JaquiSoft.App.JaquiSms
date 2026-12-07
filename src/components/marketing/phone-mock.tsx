import { BarChart3, MessageSquare, Radio, Settings2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

interface PhoneMessage {
  to: string;
  text: string;
  status: string;
}

export function PhoneMock({ className }: { className?: string }) {
  const { t } = useTranslation('home');
  const phone = t('hero.phone', { returnObjects: true }) as {
    label: string;
    title: string;
    deviceStatus: string;
    sim: string;
    queue: string;
    messages: PhoneMessage[];
  };

  return (
    <div className={cn('relative mx-auto w-full max-w-[320px]', className)}>
      <div
        aria-hidden="true"
        className="absolute -inset-8 rounded-[3rem] bg-primary/20 blur-3xl"
      />
      <figure className="relative">
        <div className="rounded-[2.6rem] border border-border-strong bg-[#0b1120] p-2.5 shadow-lift">
          <div className="overflow-hidden rounded-[2.1rem] border border-white/10 bg-[#0f172a] text-slate-100">
            <div className="flex items-center justify-between px-6 pb-2 pt-3 text-[10px] font-medium text-slate-400">
              <span>9:41</span>
              <span className="flex items-center gap-1">
                <Radio aria-hidden="true" className="size-3" />
                <span className="inline-block size-3 rounded-sm border border-slate-500" />
              </span>
            </div>

            <div className="px-5 pb-4">
              <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-slate-700" />
              <div className="flex items-center justify-between">
                <p className="font-display text-lg font-semibold text-white">{phone.title}</p>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                  {phone.deviceStatus}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                {phone.sim} · {phone.queue}
              </p>
            </div>

            <div className="space-y-2.5 px-4 pb-4">
              {phone.messages.map((message, index) => (
                <div
                  key={message.to}
                  className="rounded-xl border border-white/5 bg-white/[0.04] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-white">{message.to}</p>
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0.5 text-[9px] font-semibold',
                        index === 0 && 'bg-emerald-500/15 text-emerald-400',
                        index === 1 && 'bg-indigo-500/20 text-indigo-300',
                        index === 2 && 'bg-slate-500/20 text-slate-300',
                      )}
                    >
                      {message.status}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-300">{message.text}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-4 border-t border-white/5 px-2 py-2 text-[9px] text-slate-300">
              {[
                { icon: MessageSquare, label: 'SMS' },
                { icon: Radio, label: 'Gateway' },
                { icon: BarChart3, label: 'Métricas' },
                { icon: Settings2, label: 'Ajustes' },
              ].map(({ icon: Icon, label }, index) => (
                <div
                  key={label}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-lg py-1.5',
                    index === 0 && 'text-indigo-300',
                  )}
                >
                  <Icon aria-hidden="true" className="size-4" />
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>
        <figcaption className="mt-3 text-center text-[11px] text-muted-foreground">
          {phone.label}. {t('hero.conceptual')}
        </figcaption>
      </figure>
    </div>
  );
}
