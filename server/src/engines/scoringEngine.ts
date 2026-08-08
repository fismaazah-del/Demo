import { EvidenceDomainKey } from '../data/questionBank';
import { DomainAverages, DomainWeights, EvidenceLevelKey, GiftScoreResult, ScoredResponseInput } from './types';

/** Default configurable weighting: each evidence domain counts equally (25%). */
export const DEFAULT_DOMAIN_WEIGHTS: DomainWeights = {
  SELF: 0.25,
  HISTORICAL: 0.25,
  EXTERNAL: 0.25,
  PRACTICAL: 0.25,
};

export const DOMAIN_KEYS: EvidenceDomainKey[] = ['SELF', 'HISTORICAL', 'EXTERNAL', 'PRACTICAL'];

/**
 * Evidence-level thresholds against the 1-5 weighted composite score.
 * Kept centralized so the platform's evidence-level cutoffs stay
 * consistent between scoring, reporting, and the admin dashboard.
 */
export const EVIDENCE_LEVEL_THRESHOLDS: Record<EvidenceLevelKey, number> = {
  WEAK: 0,
  EMERGING: 2.5,
  STRONG: 3.4,
  EXCEPTIONAL: 4.2,
};

export function applyReverseScoring(value: number, reverse: boolean): number {
  return reverse ? 6 - value : value;
}

export function classifyEvidenceLevel(weightedScore: number): EvidenceLevelKey {
  if (weightedScore >= EVIDENCE_LEVEL_THRESHOLDS.EXCEPTIONAL) return 'EXCEPTIONAL';
  if (weightedScore >= EVIDENCE_LEVEL_THRESHOLDS.STRONG) return 'STRONG';
  if (weightedScore >= EVIDENCE_LEVEL_THRESHOLDS.EMERGING) return 'EMERGING';
  return 'WEAK';
}

function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

/**
 * Computes the weighted evidence model for a single gift: a 1-5 average
 * per evidence domain, a weighted composite, the spread between domains
 * (used later for cross-domain agreement), and the resulting evidence
 * level.
 */
export function scoreGift(
  giftKey: string,
  responses: ScoredResponseInput[],
  weights: DomainWeights = DEFAULT_DOMAIN_WEIGHTS,
): GiftScoreResult {
  if (responses.length === 0) {
    throw new Error(`Cannot score gift "${giftKey}" with zero responses.`);
  }

  const domainAverages = DOMAIN_KEYS.reduce((acc, domain) => {
    const domainResponses = responses.filter((r) => r.domain === domain);
    const corrected = domainResponses.map((r) => applyReverseScoring(r.value, r.reverse));
    acc[domain] = domainResponses.length > 0 ? mean(corrected) : 0;
    return acc;
  }, {} as DomainAverages);

  const presentDomains = DOMAIN_KEYS.filter((d) => responses.some((r) => r.domain === d));
  const totalWeight = presentDomains.reduce((sum, d) => sum + weights[d], 0) || 1;

  const weightedScore =
    presentDomains.reduce((sum, d) => sum + domainAverages[d] * weights[d], 0) / totalWeight;

  const presentScores = presentDomains.map((d) => domainAverages[d]);
  const domainSpread = presentScores.length > 0 ? Math.max(...presentScores) - Math.min(...presentScores) : 0;

  return {
    giftKey: giftKey as GiftScoreResult['giftKey'],
    domainAverages,
    weightedScore: round(weightedScore),
    domainSpread: round(domainSpread),
    evidenceLevel: classifyEvidenceLevel(weightedScore),
  };
}

export function round(value: number, precision = 2): number {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}
