import { EvidenceDomainKey } from '../data/questionBank';

export interface SelectableQuestion {
  id: string;
  domain: EvidenceDomainKey;
}

const DOMAINS: EvidenceDomainKey[] = ['SELF', 'HISTORICAL', 'EXTERNAL', 'PRACTICAL'];

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Randomly selects `count` questions from a gift's pool while keeping
 * coverage balanced across the four evidence domains (e.g. for count=10:
 * two domains contribute 3 items, two contribute 2). Falls back to
 * filling from the remaining pool if any single domain runs short.
 */
export function selectBalancedQuestions(pool: SelectableQuestion[], count = 10): SelectableQuestion[] {
  const byDomain = DOMAINS.reduce<Record<EvidenceDomainKey, SelectableQuestion[]>>((acc, domain) => {
    acc[domain] = shuffle(pool.filter((q) => q.domain === domain));
    return acc;
  }, {} as Record<EvidenceDomainKey, SelectableQuestion[]>);

  const base = Math.floor(count / DOMAINS.length);
  const remainder = count % DOMAINS.length;
  const domainOrder = shuffle(DOMAINS);
  const allocation = new Map<EvidenceDomainKey, number>();
  domainOrder.forEach((domain, idx) => {
    allocation.set(domain, base + (idx < remainder ? 1 : 0));
  });

  const selected: SelectableQuestion[] = [];
  const leftovers: SelectableQuestion[] = [];

  for (const domain of DOMAINS) {
    const want = allocation.get(domain) ?? 0;
    const available = byDomain[domain];
    const take = available.slice(0, want);
    selected.push(...take);
    leftovers.push(...available.slice(want));
  }

  if (selected.length < count) {
    const shortfall = count - selected.length;
    const fill = shuffle(leftovers).slice(0, shortfall);
    selected.push(...fill);
  }

  return shuffle(selected).slice(0, count);
}
