import { EvidenceDomainKey, GiftKey } from '../data/questionBank';

/** A single scored response, ready for the scoring engine. */
export interface ScoredResponseInput {
  questionId: string;
  domain: EvidenceDomainKey;
  value: number; // raw Likert response, 1-5
  reverse: boolean;
}

export type EvidenceLevelKey = 'WEAK' | 'EMERGING' | 'STRONG' | 'EXCEPTIONAL';
export type ConfidenceLevelKey = 'LOW' | 'MODERATE' | 'HIGH' | 'VERY_HIGH';

export type DomainWeights = Record<EvidenceDomainKey, number>;

export interface DomainAverages {
  SELF: number;
  HISTORICAL: number;
  EXTERNAL: number;
  PRACTICAL: number;
}

export interface GiftScoreResult {
  giftKey: GiftKey;
  domainAverages: DomainAverages;
  weightedScore: number;
  domainSpread: number;
  evidenceLevel: EvidenceLevelKey;
}

export interface ConfidenceFactors {
  consistencyFactor: number;
  crossDomainAgreementFactor: number;
  externalConfirmationFactor: number;
  practicalFruitFactor: number;
  reliabilityFactor: number;
}

export interface ConfidenceScoreResult extends ConfidenceFactors {
  score: number;
  level: ConfidenceLevelKey;
  explanation: string;
}
