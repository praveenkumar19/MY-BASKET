import { Product, ProductCategory, SearchResult } from '../types/basket';

interface IndexedProduct {
  product: Product;
  nameNorm: string;
  namePhon: string;
  nameWords: string[];
  thanglishNorm: string;
  thanglishPhon: string;
  aliases: { norm: string; phon: string; raw: string }[];
}

const indexCache = new WeakMap<Product, IndexedProduct>();

function normalize(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Phonetic normalization for common Thanglish spelling variations.
 * E.g. "Elakkai" / "Elaka" / "Yelakkai" -> "elaka"
 *      "Thakkali" / "Takali" / "Thakaali" -> "takali"
 *      "Vazhaipazham" / "Valapalam" -> "valapalam"
 */
function phonetic(raw: string): string {
  return normalize(raw)
    .replace(/\s+/g, '')
    .replace(/zh/g, 'l')
    .replace(/th/g, 't')
    .replace(/dh/g, 'd')
    .replace(/bh/g, 'b')
    .replace(/ph/g, 'p')
    .replace(/gh/g, 'g')
    .replace(/kh/g, 'k')
    .replace(/sh/g, 's')
    .replace(/ch/g, 'c')
    .replace(/aa/g, 'a')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/ai/g, 'a')
    .replace(/ei/g, 'i')
    .replace(/([a-z])\1+/g, '$1')
    .replace(/^y([aeiou])/, '$1')
    .replace(/y/g, 'i')
    .replace(/w/g, 'v');
}

function getIndexed(product: Product): IndexedProduct {
  const cached = indexCache.get(product);
  if (cached) return cached;

  const nameNorm = normalize(product.name);
  const indexed: IndexedProduct = {
    product,
    nameNorm,
    namePhon: phonetic(product.name),
    nameWords: nameNorm.split(' '),
    thanglishNorm: normalize(product.thanglish),
    thanglishPhon: phonetic(product.thanglish),
    aliases: product.aliases.map((raw) => ({
      raw,
      norm: normalize(raw),
      phon: phonetic(raw),
    })),
  };
  indexCache.set(product, indexed);
  return indexed;
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  let prev = new Array<number>(a.length + 1);
  let curr = new Array<number>(a.length + 1);
  for (let j = 0; j <= a.length; j++) prev[j] = j;

  for (let i = 1; i <= b.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= a.length; j++) {
      const cost = b[i - 1] === a[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[a.length];
}

export function searchProducts(
  query: string,
  products: Product[],
  limit = 14,
  categoryFilter?: ProductCategory | 'All'
): SearchResult[] {
  const qNorm = normalize(query);
  if (!qNorm) return [];

  const qPhon = phonetic(query);
  const results: SearchResult[] = [];

  for (const product of products) {
    if (categoryFilter && categoryFilter !== 'All' && product.category !== categoryFilter) {
      continue;
    }

    const idx = getIndexed(product);
    let bestScore = 0;
    let matchedAlias: string | null = null;

    // 1. Direct English name match
    if (idx.nameNorm === qNorm) {
      bestScore = 100;
    } else if (idx.nameNorm.startsWith(qNorm)) {
      bestScore = 92;
    } else if (idx.nameWords.some((w) => w.startsWith(qNorm))) {
      bestScore = 88;
    } else if (idx.nameNorm.includes(qNorm)) {
      bestScore = 80;
    }

    // 2. Direct Thanglish display name match
    const showThanglish = idx.thanglishNorm !== idx.nameNorm;
    if (idx.thanglishNorm === qNorm) {
      if (98 > bestScore) {
        bestScore = 98;
        matchedAlias = showThanglish ? product.thanglish : null;
      }
    } else if (idx.thanglishNorm.startsWith(qNorm)) {
      if (91 > bestScore) {
        bestScore = 91;
        matchedAlias = showThanglish ? product.thanglish : null;
      }
    } else if (idx.thanglishNorm.includes(qNorm)) {
      if (79 > bestScore) {
        bestScore = 79;
        matchedAlias = showThanglish ? product.thanglish : null;
      }
    }

    // 3. Aliases (Thanglish variations, Hindi/Tamil synonyms, short spellings)
    if (bestScore < 98) {
      for (const alias of idx.aliases) {
        if (alias.norm === qNorm) {
          if (96 > bestScore) {
            bestScore = 96;
            matchedAlias = alias.norm !== idx.nameNorm ? product.thanglish : null;
          }
          break;
        } else if (alias.norm.startsWith(qNorm)) {
          if (86 > bestScore) {
            bestScore = 86;
            matchedAlias = alias.norm !== idx.nameNorm ? product.thanglish : null;
          }
        } else if (alias.norm.includes(qNorm)) {
          if (75 > bestScore) {
            bestScore = 75;
            matchedAlias = alias.norm !== idx.nameNorm ? product.thanglish : null;
          }
        } else if (qPhon.length >= 3 && alias.phon.startsWith(qPhon)) {
          if (82 > bestScore) {
            bestScore = 82;
            matchedAlias = alias.norm !== idx.nameNorm ? product.thanglish : null;
          }
        } else if (qPhon.length >= 4 && alias.phon.includes(qPhon)) {
          if (69 > bestScore) {
            bestScore = 69;
            matchedAlias = alias.norm !== idx.nameNorm ? product.thanglish : null;
          }
        } else if (qPhon.length >= 4 && Math.abs(alias.phon.length - qPhon.length) <= 2) {
          const dist = levenshtein(qPhon, alias.phon);
          const maxDist = qPhon.length >= 7 ? 2 : 1;
          if (dist <= maxDist) {
            const fuzzy = 64 - dist * 8;
            if (fuzzy > bestScore) {
              bestScore = fuzzy;
              matchedAlias = alias.norm !== idx.nameNorm ? product.thanglish : null;
            }
          }
        }
      }
    }

    // 4. Phonetic / typo fallback on primary names
    if (bestScore < 66 && qPhon.length >= 3) {
      if (idx.namePhon.startsWith(qPhon)) {
        bestScore = Math.max(bestScore, 77);
      } else if (idx.thanglishPhon.startsWith(qPhon)) {
        if (77 > bestScore) {
          bestScore = 77;
          matchedAlias = showThanglish ? product.thanglish : null;
        }
      } else if (qPhon.length >= 5) {
        const dName = levenshtein(qPhon, idx.namePhon);
        const dThang = levenshtein(qPhon, idx.thanglishPhon);
        if (dName <= 2) bestScore = Math.max(bestScore, 60 - dName * 8);
        if (dThang <= 2 && 60 - dThang * 8 > bestScore) {
          bestScore = 60 - dThang * 8;
          matchedAlias = showThanglish ? product.thanglish : null;
        }
      }
    }

    if (bestScore > 0) {
      results.push({ product, matchedAlias, score: bestScore });
    }
  }

  return results
    .sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name))
    .slice(0, limit);
}

export function formatProductSubtitle(product: {
  name: string;
  thanglish: string;
  category: ProductCategory;
}): string {
  if (product.thanglish && product.thanglish.toLowerCase() !== product.name.toLowerCase()) {
    return `${product.category} · ${product.thanglish}`;
  }
  return product.category;
}
