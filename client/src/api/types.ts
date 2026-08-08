export type GiftKey = 'leadership' | 'teaching' | 'innovation' | 'analysis';
export type EvidenceDomainKey = 'SELF' | 'HISTORICAL' | 'EXTERNAL' | 'PRACTICAL';
export type EvidenceLevelKey = 'WEAK' | 'EMERGING' | 'STRONG' | 'EXCEPTIONAL';
export type ConfidenceLevelKey = 'LOW' | 'MODERATE' | 'HIGH' | 'VERY_HIGH';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'PARTICIPANT' | 'ADMIN';
}

export interface Gift {
  id: string;
  key: GiftKey;
  name: string;
  description: string;
}

export interface AssessmentQuestionDto {
  questionId: string;
  orderIndex: number;
  text: string;
  value: number | null;
}

export interface AssessmentInProgressDto {
  id: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
  startedAt: string;
  completedAt: string | null;
  totalQuestions: number;
  answeredCount: number;
  questions: AssessmentQuestionDto[];
}

export interface DomainAverages {
  SELF: number;
  HISTORICAL: number;
  EXTERNAL: number;
  PRACTICAL: number;
}

export interface DomainEvidenceLine {
  domain: EvidenceDomainKey;
  isSupporting: boolean;
  text: string;
}

export interface GiftInference {
  giftKey: GiftKey;
  giftName: string;
  evidenceLevel: EvidenceLevelKey;
  levelTitle: string;
  narrative: string;
  exemplars: string[];
  exemplarDisclaimer: string | null;
  domainEvidence: DomainEvidenceLine[];
  supportingEvidenceSummary: string;
}

export interface ShadowRisk {
  name: string;
  description: string;
  developmentAdvice: string;
}

export interface ShadowStrengths {
  summary: string;
  risks: ShadowRisk[];
}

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

export interface ActionPlan {
  thirtyDay: string[];
  ninetyDay: string[];
  books: string[];
  courses: string[];
  mentors: string[];
  servingOpportunities: string[];
  reflectionQuestions: string[];
  prayerFocus: string[];
  skillBuildingPlan: string[];
  evidenceCollectionPlan: string[];
  accountabilityRecommendations: string[];
}

export interface FrameworkDistinction {
  term: string;
  explanation: string;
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
  frameworkDistinctions: FrameworkDistinction[];
  actionPlan: ActionPlan | null;
  suggestedExpressions: {
    giftName: string;
    ministryExpressions: string[];
    professionalExpressions: string[];
    volunteerExpressions: string[];
    leadershipOpportunities: string[];
  } | null;
}
