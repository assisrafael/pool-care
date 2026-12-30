import { describe, expect, it } from 'vitest';
import document from '../../docs/PRODUCTS.md?raw';
import { catalogue, type CatalogueProduct } from './catalogue.ts';
import { products } from './products.ts';

const entries: [string, CatalogueProduct][] = Object.entries(catalogue);
const ids = entries.map(([id]) => id).sort();

/** The rows of the summary tables: ID, brand, name, type and, for chlorine, strength. */
const summary = [...document.matchAll(/^\| `(PROD-[A-Z0-9-]+)` \|(.+)\|$/gm)].map((match) => {
  const [brand, name, type, strength] = match[2]!.split('|').map((cell) => cell.trim());
  return { id: match[1]!, brand, name, type: type!, strength: strength! };
});

describe('built-in product database', () => {
  it('has the same products as the database document', () => {
    const headings = [...document.matchAll(/^### `(PROD-[A-Z0-9-]+)`/gm)].map((m) => m[1]!);
    expect(ids).toEqual(headings.sort());
    expect(ids).toEqual(summary.map((row) => row.id).sort());
  });

  it('matches the document on brand, name and type', () => {
    for (const row of summary) {
      const product = (catalogue as Record<string, CatalogueProduct>)[row.id]!;
      const type = row.type.startsWith('`')
        ? row.type.slice(1, -1)
        : row.type.startsWith('Algaecide')
          ? 'algaecide'
          : 'flocculant';
      expect([row.id, product.brand, product.name, product.type]).toEqual([
        row.id,
        row.brand,
        row.name,
        type,
      ]);
    }
  });

  it('matches the document on chlorine strength', () => {
    // Only the chlorine table has a strength column.
    const rows = summary.filter((row) => /^(not published$|[\d.]+%$)/.test(row.strength));
    const chlorine = entries.filter(([, p]) => /^P-(CAH|DIC|TRI|LIQ)$/.test(p.type));
    expect(rows).toHaveLength(chlorine.length);
    for (const row of rows) {
      const percent = row.strength === 'not published' ? undefined : parseFloat(row.strength);
      const { strength } = (catalogue as Record<string, CatalogueProduct>)[row.id]!;
      expect([row.id, strength?.min, strength?.max]).toEqual([row.id, percent, percent]);
    }
  });

  it('gives each product a known chemical type', () => {
    const known = [...Object.keys(products), 'algaecide', 'flocculant'];
    for (const [, product] of entries) expect(known).toContain(product.type);
  });
});
