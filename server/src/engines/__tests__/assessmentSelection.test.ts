import { describe, expect, it } from 'vitest';
import { selectBalancedQuestions, SelectableQuestion } from '../assessmentSelection';

function makePool(): SelectableQuestion[] {
  const pool: SelectableQuestion[] = [];
  const domains = ['SELF', 'HISTORICAL', 'EXTERNAL', 'PRACTICAL'] as const;
  domains.forEach((domain) => {
    for (let i = 0; i < 13; i++) {
      pool.push({ id: `${domain}-${i}`, domain });
    }
  });
  return pool;
}

describe('selectBalancedQuestions', () => {
  it('always returns exactly `count` unique questions', () => {
    const pool = makePool();
    for (let i = 0; i < 25; i++) {
      const selected = selectBalancedQuestions(pool, 10);
      expect(selected.length).toBe(10);
      expect(new Set(selected.map((q) => q.id)).size).toBe(10);
    }
  });

  it('draws from every domain when the pool supports it', () => {
    const pool = makePool();
    const seenDomains = new Set<string>();
    // run several draws; over enough trials every domain should show up
    for (let i = 0; i < 20; i++) {
      selectBalancedQuestions(pool, 10).forEach((q) => seenDomains.add(q.domain));
    }
    expect(seenDomains.size).toBe(4);
  });

  it('produces a different selection across repeated calls (randomized)', () => {
    const pool = makePool();
    const draws = Array.from({ length: 10 }, () =>
      selectBalancedQuestions(pool, 10)
        .map((q) => q.id)
        .sort()
        .join(','),
    );
    expect(new Set(draws).size).toBeGreaterThan(1);
  });
});
