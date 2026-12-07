import { Alert } from '@/components/ui/alert';
import { CodeBlock } from '@/components/marketing/code-block';
import { EndpointBadge } from '@/components/documentation/endpoint-badge';
import type { DocBlock } from '@/types/content';

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function DocBlocks({ blocks }: { blocks: DocBlock[] }) {
  return (
    <div className="space-y-5">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'h2':
            return (
              <h2
                key={index}
                id={slugify(block.text)}
                className="scroll-mt-24 pt-4 font-display text-2xl font-bold"
              >
                {block.text}
              </h2>
            );
          case 'h3':
            return (
              <h3
                key={index}
                id={slugify(block.text)}
                className="scroll-mt-24 pt-2 font-display text-lg font-semibold"
              >
                {block.text}
              </h3>
            );
          case 'p':
            return (
              <p key={index} className="leading-relaxed text-muted-foreground">
                {block.text}
              </p>
            );
          case 'code':
            return (
              <CodeBlock
                key={index}
                code={block.lines.join('\n')}
                language={block.lang}
                title={block.title}
                showLineNumbers
              />
            );
          case 'list': {
            const ListTag = block.ordered ? 'ol' : 'ul';
            return (
              <ListTag
                key={index}
                className={
                  block.ordered
                    ? 'list-decimal space-y-2 pl-5 leading-relaxed text-muted-foreground'
                    : 'list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground'
                }
              >
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ListTag>
            );
          }
          case 'table':
            return (
              <div key={index} className="scrollbar-thin overflow-x-auto rounded-lg border border-border">
                <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                  <thead className="bg-surface-muted">
                    <tr>
                      {block.headers.map((header) => (
                        <th
                          key={header}
                          scope="col"
                          className="border-b border-border px-4 py-2.5 font-display text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row) => (
                      <tr key={row.join('|')} className="even:bg-surface-muted/40">
                        {row.map((cell, cellIndex) => (
                          <td
                            key={cellIndex}
                            className={
                              cellIndex === 0
                                ? 'border-b border-border/60 px-4 py-2.5 font-mono text-xs font-medium'
                                : 'border-b border-border/60 px-4 py-2.5 text-muted-foreground'
                            }
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'callout':
            return (
              <Alert key={index} variant={block.tone === 'danger' ? 'error' : block.tone}>
                <p className="font-display font-semibold text-foreground">{block.title}</p>
                <p>{block.text}</p>
              </Alert>
            );
          case 'endpoint':
            return (
              <EndpointBadge key={index} method={block.method} path={block.path} summary={block.summary} />
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
