import { prisma } from '../lib/prisma';
import { EvidenceDomainKey, GiftKey } from '../data/questionBank';
import { selectBalancedQuestions, SelectableQuestion } from '../engines/assessmentSelection';
import { DEFAULT_DOMAIN_WEIGHTS, scoreGift } from '../engines/scoringEngine';
import { computeConfidenceScore } from '../engines/confidenceEngine';
import { DomainWeights, ScoredResponseInput } from '../engines/types';
import { buildAssessmentResultsDto } from './resultsService';

export class AssessmentError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

const QUESTIONS_PER_GIFT = 10;

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function createAssessment(userId: string) {
  const existing = await prisma.assessment.findFirst({
    where: { userId, status: 'IN_PROGRESS' },
  });
  if (existing) {
    return getAssessmentForTaking(existing.id, userId);
  }

  const gifts = await prisma.gift.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } });
  if (gifts.length === 0) {
    throw new AssessmentError('No active gifts are configured. Contact an administrator.', 500);
  }

  const allSelected: { questionId: string; giftKey: string }[] = [];

  for (const gift of gifts) {
    const questions = await prisma.question.findMany({
      where: { giftId: gift.id, isActive: true },
      include: { domain: true },
    });
    const pool: SelectableQuestion[] = questions.map((q) => ({
      id: q.id,
      domain: q.domain.key as EvidenceDomainKey,
    }));
    if (pool.length < QUESTIONS_PER_GIFT) {
      throw new AssessmentError(
        `Gift "${gift.name}" has only ${pool.length} active questions; at least ${QUESTIONS_PER_GIFT} are required.`,
        500,
      );
    }
    const selected = selectBalancedQuestions(pool, QUESTIONS_PER_GIFT);
    selected.forEach((q) => allSelected.push({ questionId: q.id, giftKey: gift.key }));
  }

  const ordered = shuffle(allSelected);

  const assessment = await prisma.assessment.create({
    data: {
      userId,
      status: 'IN_PROGRESS',
      discoveryType: 'GIFT_DISCOVERY',
      assessmentQuestions: {
        create: ordered.map((q, idx) => ({ questionId: q.questionId, orderIndex: idx })),
      },
    },
  });

  return getAssessmentForTaking(assessment.id, userId);
}

export async function getAssessmentForTaking(assessmentId: string, userId: string) {
  const assessment = await prisma.assessment.findUnique({
    where: { id: assessmentId },
    include: {
      assessmentQuestions: {
        include: { question: true },
        orderBy: { orderIndex: 'asc' },
      },
      responses: true,
    },
  });

  if (!assessment || assessment.userId !== userId) {
    throw new AssessmentError('Assessment not found.', 404);
  }

  const responseByQuestion = new Map(assessment.responses.map((r) => [r.questionId, r.value]));

  return {
    id: assessment.id,
    status: assessment.status,
    startedAt: assessment.startedAt,
    completedAt: assessment.completedAt,
    totalQuestions: assessment.assessmentQuestions.length,
    answeredCount: assessment.responses.length,
    questions: assessment.assessmentQuestions.map((aq) => ({
      questionId: aq.questionId,
      orderIndex: aq.orderIndex,
      text: aq.question.text,
      value: responseByQuestion.get(aq.questionId) ?? null,
    })),
  };
}

export interface ResponseInput {
  questionId: string;
  value: number;
}

export async function saveResponses(assessmentId: string, userId: string, responses: ResponseInput[]) {
  const assessment = await prisma.assessment.findUnique({
    where: { id: assessmentId },
    include: { assessmentQuestions: true },
  });

  if (!assessment || assessment.userId !== userId) {
    throw new AssessmentError('Assessment not found.', 404);
  }
  if (assessment.status !== 'IN_PROGRESS') {
    throw new AssessmentError('This assessment has already been completed.', 409);
  }

  const validQuestionIds = new Set(assessment.assessmentQuestions.map((aq) => aq.questionId));
  for (const r of responses) {
    if (!validQuestionIds.has(r.questionId)) {
      throw new AssessmentError(`Question ${r.questionId} is not part of this assessment.`, 400);
    }
    if (!Number.isInteger(r.value) || r.value < 1 || r.value > 5) {
      throw new AssessmentError('Each response value must be an integer between 1 and 5.', 400);
    }
  }

  await prisma.$transaction(
    responses.map((r) =>
      prisma.response.upsert({
        where: { assessmentId_questionId: { assessmentId, questionId: r.questionId } },
        create: { assessmentId, questionId: r.questionId, value: r.value },
        update: { value: r.value },
      }),
    ),
  );

  return getAssessmentForTaking(assessmentId, userId);
}

async function getEffectiveWeights(giftId: string): Promise<DomainWeights> {
  const domains = await prisma.evidenceDomain.findMany();
  const weights: DomainWeights = { ...DEFAULT_DOMAIN_WEIGHTS };
  domains.forEach((d) => {
    weights[d.key as EvidenceDomainKey] = d.defaultWeight;
  });

  const globalOverrides = await prisma.scoringWeight.findMany({
    where: { giftId: null },
    include: { domain: true },
  });
  globalOverrides.forEach((w) => {
    weights[w.domain.key as EvidenceDomainKey] = w.weight;
  });

  const giftOverrides = await prisma.scoringWeight.findMany({
    where: { giftId },
    include: { domain: true },
  });
  giftOverrides.forEach((w) => {
    weights[w.domain.key as EvidenceDomainKey] = w.weight;
  });

  return weights;
}

export async function submitAssessment(assessmentId: string, userId: string) {
  const assessment = await prisma.assessment.findUnique({
    where: { id: assessmentId },
    include: {
      assessmentQuestions: { include: { question: { include: { gift: true, domain: true } } } },
      responses: true,
    },
  });

  if (!assessment || assessment.userId !== userId) {
    throw new AssessmentError('Assessment not found.', 404);
  }
  if (assessment.status !== 'IN_PROGRESS') {
    throw new AssessmentError('This assessment has already been completed.', 409);
  }
  if (assessment.responses.length < assessment.assessmentQuestions.length) {
    const missing = assessment.assessmentQuestions.length - assessment.responses.length;
    throw new AssessmentError(
      `${missing} question(s) still need a response before this assessment can be submitted.`,
      400,
    );
  }

  const responseByQuestion = new Map(assessment.responses.map((r) => [r.questionId, r.value]));

  const byGift = new Map<string, { giftId: string; giftKey: string; giftName: string; responses: ScoredResponseInput[] }>();
  for (const aq of assessment.assessmentQuestions) {
    const q = aq.question;
    const value = responseByQuestion.get(q.id);
    if (value === undefined) continue;
    if (!byGift.has(q.giftId)) {
      byGift.set(q.giftId, { giftId: q.giftId, giftKey: q.gift.key, giftName: q.gift.name, responses: [] });
    }
    byGift.get(q.giftId)!.responses.push({
      questionId: q.id,
      domain: q.domain.key as EvidenceDomainKey,
      value,
      reverse: q.isReverseScored,
    });
  }

  const scored = await Promise.all(
    Array.from(byGift.values()).map(async (entry) => {
      const weights = await getEffectiveWeights(entry.giftId);
      const result = scoreGift(entry.giftKey, entry.responses, weights);
      return { ...entry, result };
    }),
  );

  scored.sort((a, b) => b.result.weightedScore - a.result.weightedScore);

  await prisma.$transaction(
    scored.map((s, idx) =>
      prisma.giftScore.upsert({
        where: { assessmentId_giftId: { assessmentId, giftId: s.giftId } },
        create: {
          assessmentId,
          giftId: s.giftId,
          selfScore: s.result.domainAverages.SELF,
          historicalScore: s.result.domainAverages.HISTORICAL,
          externalScore: s.result.domainAverages.EXTERNAL,
          practicalScore: s.result.domainAverages.PRACTICAL,
          weightedScore: s.result.weightedScore,
          domainSpread: s.result.domainSpread,
          evidenceLevel: s.result.evidenceLevel,
          rank: idx + 1,
        },
        update: {
          selfScore: s.result.domainAverages.SELF,
          historicalScore: s.result.domainAverages.HISTORICAL,
          externalScore: s.result.domainAverages.EXTERNAL,
          practicalScore: s.result.domainAverages.PRACTICAL,
          weightedScore: s.result.weightedScore,
          domainSpread: s.result.domainSpread,
          evidenceLevel: s.result.evidenceLevel,
          rank: idx + 1,
        },
      }),
    ),
  );

  const top = scored[0];
  const confidence = computeConfidenceScore(
    top.responses,
    top.result.domainAverages,
    top.result.domainSpread,
    top.giftName,
  );

  await prisma.purposeConfidenceScore.upsert({
    where: { assessmentId },
    create: {
      assessmentId,
      score: confidence.score,
      level: confidence.level,
      consistencyFactor: confidence.consistencyFactor,
      crossDomainAgreementFactor: confidence.crossDomainAgreementFactor,
      externalConfirmationFactor: confidence.externalConfirmationFactor,
      practicalFruitFactor: confidence.practicalFruitFactor,
      reliabilityFactor: confidence.reliabilityFactor,
      explanation: confidence.explanation,
    },
    update: {
      score: confidence.score,
      level: confidence.level,
      consistencyFactor: confidence.consistencyFactor,
      crossDomainAgreementFactor: confidence.crossDomainAgreementFactor,
      externalConfirmationFactor: confidence.externalConfirmationFactor,
      practicalFruitFactor: confidence.practicalFruitFactor,
      reliabilityFactor: confidence.reliabilityFactor,
      explanation: confidence.explanation,
    },
  });

  await prisma.assessment.update({
    where: { id: assessmentId },
    data: { status: 'COMPLETED', completedAt: new Date() },
  });

  return buildAssessmentResultsDto(assessmentId);
}

export type { GiftKey };
