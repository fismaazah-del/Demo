import { prisma } from '../lib/prisma';
import { GiftKey } from '../data/questionBank';
import { buildGiftInference, GiftInference } from '../engines/inferenceEngine';
import { getShadowStrengths } from '../engines/shadowStrengthEngine';
import { GIFT_PROFILES, ShadowStrengths } from '../data/giftProfiles';
import {
  buildPurposeHypothesis,
  buildActionPlan,
  ActionPlan,
  PURPOSE_FRAMEWORK_DISTINCTIONS,
  RankedGiftSummary,
} from '../engines/purposeHypothesisEngine';
import { ConfidenceLevelKey, DomainAverages, EvidenceLevelKey } from '../engines/types';

export interface GiftResultDto {
  giftKey: GiftKey;
  giftName: string;
  rank: number;
  evidenceLevel: EvidenceLevelKey;
  weightedScore: number;
  domainAverages: DomainAverages;
  domainSpread: number;
  inference: GiftInference;
  shadowStrengths: ShadowStrengths | null;
}

export interface AssessmentResultsDto {
  assessmentId: string;
  status: string;
  startedAt: string;
  completedAt: string | null;
  participant: { name: string; email: string };
  giftResults: GiftResultDto[];
  confidence: {
    score: number;
    level: ConfidenceLevelKey;
    explanation: string;
    factors: {
      consistencyFactor: number;
      crossDomainAgreementFactor: number;
      externalConfirmationFactor: number;
      practicalFruitFactor: number;
      reliabilityFactor: number;
    };
  } | null;
  purposeHypothesis: string;
  frameworkDistinctions: typeof PURPOSE_FRAMEWORK_DISTINCTIONS;
  actionPlan: ActionPlan | null;
  suggestedExpressions: {
    giftName: string;
    ministryExpressions: string[];
    professionalExpressions: string[];
    volunteerExpressions: string[];
    leadershipOpportunities: string[];
  } | null;
}

export async function buildAssessmentResultsDto(assessmentId: string): Promise<AssessmentResultsDto> {
  const assessment = await prisma.assessment.findUniqueOrThrow({
    where: { id: assessmentId },
    include: {
      user: true,
      giftScores: { include: { gift: true }, orderBy: { rank: 'asc' } },
      confidenceScore: true,
    },
  });

  const giftResults: GiftResultDto[] = assessment.giftScores.map((gs) => {
    const giftKey = gs.gift.key as GiftKey;
    const domainAverages: DomainAverages = {
      SELF: gs.selfScore,
      HISTORICAL: gs.historicalScore,
      EXTERNAL: gs.externalScore,
      PRACTICAL: gs.practicalScore,
    };
    const evidenceLevel = gs.evidenceLevel as EvidenceLevelKey;
    const inference = buildGiftInference(giftKey, gs.gift.name, evidenceLevel, domainAverages);
    return {
      giftKey,
      giftName: gs.gift.name,
      rank: gs.rank,
      evidenceLevel,
      weightedScore: gs.weightedScore,
      domainAverages,
      domainSpread: gs.domainSpread,
      inference,
      shadowStrengths: getShadowStrengths(giftKey, evidenceLevel),
    };
  });

  const rankedGifts: RankedGiftSummary[] = giftResults
    .slice()
    .sort((a, b) => a.rank - b.rank)
    .map((g) => ({
      giftKey: g.giftKey,
      giftName: g.giftName,
      evidenceLevel: g.evidenceLevel,
      weightedScore: g.weightedScore,
      rank: g.rank,
    }));

  const purposeHypothesis = buildPurposeHypothesis(rankedGifts);
  const topGift = rankedGifts[0];
  const actionPlan = topGift && topGift.evidenceLevel !== 'WEAK' ? buildActionPlan(topGift.giftKey, topGift.giftName) : null;
  const suggestedExpressions =
    topGift && topGift.evidenceLevel !== 'WEAK'
      ? {
          giftName: topGift.giftName,
          ministryExpressions: GIFT_PROFILES[topGift.giftKey].ministryExpressions,
          professionalExpressions: GIFT_PROFILES[topGift.giftKey].professionalExpressions,
          volunteerExpressions: GIFT_PROFILES[topGift.giftKey].volunteerExpressions,
          leadershipOpportunities: GIFT_PROFILES[topGift.giftKey].leadershipOpportunities,
        }
      : null;

  return {
    assessmentId: assessment.id,
    status: assessment.status,
    startedAt: assessment.startedAt.toISOString(),
    completedAt: assessment.completedAt ? assessment.completedAt.toISOString() : null,
    participant: { name: assessment.user.name, email: assessment.user.email },
    giftResults,
    confidence: assessment.confidenceScore
      ? {
          score: assessment.confidenceScore.score,
          level: assessment.confidenceScore.level as ConfidenceLevelKey,
          explanation: assessment.confidenceScore.explanation,
          factors: {
            consistencyFactor: assessment.confidenceScore.consistencyFactor,
            crossDomainAgreementFactor: assessment.confidenceScore.crossDomainAgreementFactor,
            externalConfirmationFactor: assessment.confidenceScore.externalConfirmationFactor,
            practicalFruitFactor: assessment.confidenceScore.practicalFruitFactor,
            reliabilityFactor: assessment.confidenceScore.reliabilityFactor,
          },
        }
      : null,
    purposeHypothesis,
    frameworkDistinctions: PURPOSE_FRAMEWORK_DISTINCTIONS,
    actionPlan,
    suggestedExpressions,
  };
}
