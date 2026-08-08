import { describe, expect, it } from 'vitest';
import { classifyConfidenceLevel, computeConfidenceScore } from '../confidenceEngine';
import { ScoredResponseInput } from '../types';

describe('confidenceEngine', () => {
  it('classifies confidence bands correctly', () => {
    expect(classifyConfidenceLevel(10)).toBe('LOW');
    expect(classifyConfidenceLevel(50)).toBe('MODERATE');
    expect(classifyConfidenceLevel(65)).toBe('HIGH');
    expect(classifyConfidenceLevel(90)).toBe('VERY_HIGH');
  });

  it('produces very high confidence for maximally consistent, convergent evidence', () => {
    const responses: ScoredResponseInput[] = [
      { questionId: 's1', domain: 'SELF', value: 5, reverse: false },
      { questionId: 's2', domain: 'SELF', value: 5, reverse: false },
      { questionId: 's3', domain: 'SELF', value: 5, reverse: false },
      { questionId: 'h1', domain: 'HISTORICAL', value: 5, reverse: false },
      { questionId: 'h2', domain: 'HISTORICAL', value: 5, reverse: false },
      { questionId: 'e1', domain: 'EXTERNAL', value: 5, reverse: false },
      { questionId: 'e2', domain: 'EXTERNAL', value: 5, reverse: false },
      { questionId: 'p1', domain: 'PRACTICAL', value: 5, reverse: false },
      { questionId: 'p2', domain: 'PRACTICAL', value: 5, reverse: false },
      { questionId: 'p3', domain: 'PRACTICAL', value: 5, reverse: false },
    ];
    const domainAverages = { SELF: 5, HISTORICAL: 5, EXTERNAL: 5, PRACTICAL: 5 };
    const result = computeConfidenceScore(responses, domainAverages, 0, 'Leadership');
    expect(result.level).toBe('VERY_HIGH');
    expect(result.score).toBeGreaterThanOrEqual(80);
    expect(result.explanation).toContain('Leadership');
  });

  it('produces low confidence for inconsistent, divergent evidence', () => {
    const responses: ScoredResponseInput[] = [
      { questionId: 's1', domain: 'SELF', value: 5, reverse: false },
      { questionId: 's2', domain: 'SELF', value: 1, reverse: false },
      { questionId: 's3', domain: 'SELF', value: 5, reverse: false },
      { questionId: 'h1', domain: 'HISTORICAL', value: 1, reverse: false },
      { questionId: 'h2', domain: 'HISTORICAL', value: 5, reverse: false },
      { questionId: 'e1', domain: 'EXTERNAL', value: 1, reverse: false },
      { questionId: 'e2', domain: 'EXTERNAL', value: 1, reverse: false },
      { questionId: 'p1', domain: 'PRACTICAL', value: 1, reverse: false },
      { questionId: 'p2', domain: 'PRACTICAL', value: 5, reverse: false },
      { questionId: 'p3', domain: 'PRACTICAL', value: 1, reverse: false },
    ];
    const domainAverages = { SELF: 3.67, HISTORICAL: 3, EXTERNAL: 1, PRACTICAL: 2.33 };
    const result = computeConfidenceScore(responses, domainAverages, 2.67, 'Leadership');
    expect(result.level === 'LOW' || result.level === 'MODERATE').toBe(true);
  });
});
