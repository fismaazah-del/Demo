import { EvidenceDomainKey } from '../data/questionBank';
import { applyReverseScoring, round } from './scoringEngine';
import { ConfidenceLevelKey, ConfidenceScoreResult, ScoredResponseInput } from './types';

/**
 * The theoretical maximum standard deviation for a set of 1-5 Likert
 * responses (half the items at 1, half at 5). Used to normalize observed
 * spread into a 0-100 "how consistent were you" factor.
 */
const MAX_LIKERT_STD_DEV = 2.0;
const LIKERT_SCALE_RANGE = 4; // 5 - 1

function standardDeviation(values: number[]): number {
  if (values.length < 2) return 0;
  const avg = values.reduce((s, v) => s + v, 0) / values.length;
  const variance = values.reduce((s, v) => s + (v - avg) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}

function normalizeToPercent(value: number, min: number, max: number): number {
  const clamped = Math.min(Math.max(value, min), max);
  return round(((clamped - min) / (max - min)) * 100, 1);
}

export function classifyConfidenceLevel(score: number): ConfidenceLevelKey {
  if (score >= 80) return 'VERY_HIGH';
  if (score >= 65) return 'HIGH';
  if (score >= 50) return 'MODERATE';
  return 'LOW';
}

/**
 * Builds the Purpose Confidence Score for the assessment's top-ranked
 * gift. The score is a composite of five independent, explainable
 * factors - never a restatement of the gift score itself.
 */
export function computeConfidenceScore(
  topGiftResponses: ScoredResponseInput[],
  topGiftDomainAverages: { SELF: number; HISTORICAL: number; EXTERNAL: number; PRACTICAL: number },
  topGiftDomainSpread: number,
  topGiftName: string,
): ConfidenceScoreResult {
  const corrected = topGiftResponses.map((r) => applyReverseScoring(r.value, r.reverse));
  const overallStdDev = standardDeviation(corrected);
  const consistencyFactor = round(100 - normalizeToPercent(overallStdDev, 0, MAX_LIKERT_STD_DEV));

  const crossDomainAgreementFactor = round(
    100 - normalizeToPercent(topGiftDomainSpread, 0, LIKERT_SCALE_RANGE),
  );

  const externalConfirmationFactor = normalizeToPercent(topGiftDomainAverages.EXTERNAL, 1, 5);
  const practicalFruitFactor = normalizeToPercent(topGiftDomainAverages.PRACTICAL, 1, 5);

  const domainGroups: EvidenceDomainKey[] = ['SELF', 'HISTORICAL', 'EXTERNAL', 'PRACTICAL'];
  const withinDomainRanges = domainGroups
    .map((domain) => {
      const items = topGiftResponses
        .filter((r) => r.domain === domain)
        .map((r) => applyReverseScoring(r.value, r.reverse));
      if (items.length < 2) return null;
      return Math.max(...items) - Math.min(...items);
    })
    .filter((v): v is number => v !== null);
  const avgWithinDomainRange =
    withinDomainRanges.length > 0
      ? withinDomainRanges.reduce((s, v) => s + v, 0) / withinDomainRanges.length
      : 0;
  const reliabilityFactor = round(100 - normalizeToPercent(avgWithinDomainRange, 0, LIKERT_SCALE_RANGE));

  const score = round(
    (consistencyFactor +
      crossDomainAgreementFactor +
      externalConfirmationFactor +
      practicalFruitFactor +
      reliabilityFactor) /
      5,
    1,
  );

  const level = classifyConfidenceLevel(score);

  const explanation = buildExplanation(level, topGiftName, {
    consistencyFactor,
    crossDomainAgreementFactor,
    externalConfirmationFactor,
    practicalFruitFactor,
    reliabilityFactor,
  });

  return {
    score,
    level,
    consistencyFactor,
    crossDomainAgreementFactor,
    externalConfirmationFactor,
    practicalFruitFactor,
    reliabilityFactor,
    explanation,
  };
}

function describeFactor(name: string, value: number): string {
  if (value >= 75) return `strong ${name}`;
  if (value >= 50) return `moderate ${name}`;
  return `limited ${name}`;
}

function buildExplanation(
  level: ConfidenceLevelKey,
  topGiftName: string,
  factors: {
    consistencyFactor: number;
    crossDomainAgreementFactor: number;
    externalConfirmationFactor: number;
    practicalFruitFactor: number;
    reliabilityFactor: number;
  },
): string {
  const levelText: Record<ConfidenceLevelKey, string> = {
    LOW: 'Low Confidence',
    MODERATE: 'Moderate Confidence',
    HIGH: 'High Confidence',
    VERY_HIGH: 'Very High Confidence',
  };

  const parts = [
    describeFactor('response consistency', factors.consistencyFactor),
    describeFactor('agreement across the four evidence domains', factors.crossDomainAgreementFactor),
    describeFactor('confirmation from other people', factors.externalConfirmationFactor),
    describeFactor('observable, real-world fruit', factors.practicalFruitFactor),
    describeFactor('internal reliability across related items', factors.reliabilityFactor),
  ];

  return (
    `This assessment produced ${levelText[level]} in the ${topGiftName} evidence pattern. ` +
    `That conclusion is based on ${parts[0]}, ${parts[1]}, ${parts[2]}, ${parts[3]}, and ${parts[4]}. ` +
    `A Purpose Confidence Score never means "God confirmed this" - it means the collected evidence ` +
    `converges (or does not yet converge) enough to be worth testing further through prayer, community, and action.`
  );
}
