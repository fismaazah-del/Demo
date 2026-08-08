import { describe, expect, it } from 'vitest';
import { classifyEvidenceLevel, scoreGift, DEFAULT_DOMAIN_WEIGHTS } from '../scoringEngine';
import { ScoredResponseInput } from '../types';

function makeResponses(overrides: Partial<Record<string, number>> = {}): ScoredResponseInput[] {
  const base: ScoredResponseInput[] = [
    { questionId: 's1', domain: 'SELF', value: 5, reverse: false },
    { questionId: 's2', domain: 'SELF', value: 5, reverse: false },
    { questionId: 's3', domain: 'SELF', value: 1, reverse: true }, // corrected -> 5
    { questionId: 'h1', domain: 'HISTORICAL', value: 5, reverse: false },
    { questionId: 'h2', domain: 'HISTORICAL', value: 4, reverse: false },
    { questionId: 'e1', domain: 'EXTERNAL', value: 5, reverse: false },
    { questionId: 'e2', domain: 'EXTERNAL', value: 5, reverse: false },
    { questionId: 'p1', domain: 'PRACTICAL', value: 5, reverse: false },
    { questionId: 'p2', domain: 'PRACTICAL', value: 4, reverse: false },
    { questionId: 'p3', domain: 'PRACTICAL', value: 5, reverse: false },
  ];
  return base.map((r) => ({ ...r, value: overrides[r.questionId] ?? r.value }));
}

describe('scoreGift', () => {
  it('applies reverse scoring before averaging', () => {
    const result = scoreGift('leadership', makeResponses());
    // SELF: [5, 5, corrected(1->5)] => mean 5
    expect(result.domainAverages.SELF).toBe(5);
  });

  it('computes a weighted composite using equal default weights', () => {
    const result = scoreGift('leadership', makeResponses());
    expect(result.domainAverages.HISTORICAL).toBeCloseTo(4.5);
    expect(result.domainAverages.EXTERNAL).toBe(5);
    expect(result.domainAverages.PRACTICAL).toBeCloseTo(4.67, 1);
    // weighted score = average of the four domain means (equal weights)
    const expected = (5 + 4.5 + 5 + result.domainAverages.PRACTICAL) / 4;
    expect(result.weightedScore).toBeCloseTo(expected, 1);
  });

  it('classifies evidence levels using the configured thresholds', () => {
    expect(classifyEvidenceLevel(1.5)).toBe('WEAK');
    expect(classifyEvidenceLevel(2.5)).toBe('EMERGING');
    expect(classifyEvidenceLevel(3.4)).toBe('STRONG');
    expect(classifyEvidenceLevel(4.2)).toBe('EXCEPTIONAL');
    expect(classifyEvidenceLevel(4.99)).toBe('EXCEPTIONAL');
  });

  it('supports configurable, non-equal weights', () => {
    const heavySelfWeights = { SELF: 0.7, HISTORICAL: 0.1, EXTERNAL: 0.1, PRACTICAL: 0.1 };
    const equal = scoreGift('leadership', makeResponses());
    const heavy = scoreGift('leadership', makeResponses(), heavySelfWeights);
    expect(heavy.weightedScore).not.toBe(equal.weightedScore);
  });

  it('throws when scoring a gift with no responses', () => {
    expect(() => scoreGift('leadership', [])).toThrow();
  });

  it('default weights sum to 1', () => {
    const sum = Object.values(DEFAULT_DOMAIN_WEIGHTS).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1);
  });
});
