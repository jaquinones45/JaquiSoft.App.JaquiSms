export type DocCalloutTone = 'info' | 'warning' | 'danger' | 'success';

export type DocBlock =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'code'; lang: string; title?: string; lines: string[] }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'callout'; tone: DocCalloutTone; title: string; text: string }
  | { type: 'endpoint'; method: string; path: string; summary: string };

export interface DocPageContent {
  title: string;
  description: string;
  blocks: DocBlock[];
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface IntegrationPageContent {
  title: string;
  description: string;
  blocks: DocBlock[];
}

export interface TroubleshootingItem {
  title: string;
  steps: string[];
}
