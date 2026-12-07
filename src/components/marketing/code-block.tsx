import { useEffect, useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type * as PrismRenderer from 'prism-react-renderer';
import { useCopy } from '@/hooks/useCopy';
import { cn } from '@/lib/utils';

type PrismModule = typeof PrismRenderer;

const prismLanguageMap: Record<string, string> = {
  curl: 'bash',
  bash: 'bash',
  javascript: 'javascript',
  js: 'javascript',
  typescript: 'typescript',
  ts: 'typescript',
  nestjs: 'typescript',
  python: 'python',
  php: 'clike',
  json: 'json',
  http: 'bash',
  text: 'bash',
};

function tokenClass(types: string[]): string {
  const set = new Set(types);
  if (set.has('comment')) return 'token-comment';
  if (set.has('string') || set.has('attr-value') || set.has('template-string')) return 'token-string';
  if (set.has('keyword') || set.has('builtin') || set.has('boolean')) return 'token-keyword';
  if (set.has('function')) return 'token-function';
  if (set.has('class-name') || set.has('maybe-class-name')) return 'token-class';
  if (set.has('number')) return 'token-number';
  if (set.has('property') || set.has('attr-name') || set.has('parameter')) return 'token-property';
  if (set.has('operator') || set.has('punctuation')) return 'token-punctuation';
  if (set.has('variable') || set.has('tag')) return 'token-variable';
  return '';
}

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  showLineNumbers?: boolean;
  showCopy?: boolean;
  className?: string;
}

export function CodeBlock({
  code,
  language = 'bash',
  title,
  showLineNumbers = false,
  showCopy = true,
  className,
}: CodeBlockProps) {
  const { t } = useTranslation('common');
  const { copied, copy } = useCopy();
  const [prism, setPrism] = useState<PrismModule | null>(null);
  const source = useMemo(() => code.replace(/\s+$/, ''), [code]);
  const lines = useMemo(() => source.split('\n'), [source]);

  useEffect(() => {
    let cancelled = false;
    void import('prism-react-renderer').then(async (module) => {
      (globalThis as { Prism?: typeof module.Prism }).Prism = module.Prism;
      await Promise.all([
        import('prismjs/components/prism-bash'),
        import('prismjs/components/prism-python'),
      ]);
      if (!cancelled) setPrism(module);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const prismLanguage = (prismLanguageMap[language] ?? 'bash') as never;

  return (
    <div
      className={cn(
        'min-w-0 max-w-full overflow-hidden rounded-xl border border-white/10 bg-code-bg text-code-fg',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-[#ff5f57]" />
            <span className="size-2.5 rounded-full bg-[#febc2e]" />
            <span className="size-2.5 rounded-full bg-[#28c840]" />
          </span>
          <span className="font-mono text-xs text-slate-400">{title ?? language}</span>
        </div>
        {showCopy ? (
          <button
            type="button"
            onClick={() => void copy(source)}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2 py-1 text-[11px] font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-soft"
            aria-label={copied ? t('actions.copied') : t('actions.copy')}
          >
            {copied ? (
              <Check aria-hidden="true" className="size-3.5 text-emerald-400" />
            ) : (
              <Copy aria-hidden="true" className="size-3.5" />
            )}
            {copied ? t('actions.copied') : t('actions.copy')}
          </button>
        ) : null}
      </div>

      {prism ? (
        <prism.Highlight code={source} language={prismLanguage} theme={prism.themes.vsDark}>
          {({ tokens, getLineProps }) => (
            <pre className="scrollbar-thin overflow-x-auto px-4 py-4 text-[12.5px] leading-6">
              <code>
                {tokens.map((line, lineIndex) => {
                  const lineProps = getLineProps({ line });
                  return (
                    <span key={lineIndex} className={cn('table-row', lineProps.className)}>
                      {showLineNumbers ? (
                        <span
                          aria-hidden="true"
                          className="table-cell select-none pr-4 text-right text-[11px] text-slate-400"
                        >
                          {lineIndex + 1}
                        </span>
                      ) : null}
                      <span className="table-cell whitespace-pre">
                        {line.map((token, tokenIndex) => (
                          <span key={tokenIndex} className={tokenClass(token.types)}>
                            {token.content}
                          </span>
                        ))}
                      </span>
                    </span>
                  );
                })}
              </code>
            </pre>
          )}
        </prism.Highlight>
      ) : (
        <pre className="scrollbar-thin overflow-x-auto px-4 py-4 text-[12.5px] leading-6">
          <code>
            {lines.map((line, index) => (
              <span key={index} className="table-row">
                {showLineNumbers ? (
                  <span
                    aria-hidden="true"
                    className="table-cell select-none pr-4 text-right text-[11px] text-slate-400"
                  >
                    {index + 1}
                  </span>
                ) : null}
                <span className="table-cell whitespace-pre">{line || '\u00A0'}</span>
              </span>
            ))}
          </code>
        </pre>
      )}
    </div>
  );
}
