import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin } from '../middleware/auth';
import { prisma } from '../lib/prisma';

const router = Router();
router.use(requireAdmin);

const DOMAIN_KEYS = ['SELF', 'HISTORICAL', 'EXTERNAL', 'PRACTICAL'] as const;

// ---------------------------------------------------------------------------
// Questions
// ---------------------------------------------------------------------------

router.get('/questions', async (req, res) => {
  const giftId = typeof req.query.giftId === 'string' ? req.query.giftId : undefined;
  const domain = typeof req.query.domain === 'string' ? req.query.domain : undefined;
  const activeParam = typeof req.query.active === 'string' ? req.query.active : undefined;
  const page = Math.max(1, Number(req.query.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize ?? 50)));

  const where: Record<string, unknown> = {};
  if (giftId) where.giftId = giftId;
  if (domain) where.domain = { key: domain };
  if (activeParam === 'true') where.isActive = true;
  if (activeParam === 'false') where.isActive = false;

  const [total, questions] = await Promise.all([
    prisma.question.count({ where }),
    prisma.question.findMany({
      where,
      include: { gift: true, domain: true },
      orderBy: [{ giftId: 'asc' }, { createdAt: 'desc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  res.json({
    total,
    page,
    pageSize,
    questions: questions.map((q) => ({
      id: q.id,
      text: q.text,
      isReverseScored: q.isReverseScored,
      isActive: q.isActive,
      gift: { id: q.gift.id, key: q.gift.key, name: q.gift.name },
      domain: q.domain.key,
      createdAt: q.createdAt,
      updatedAt: q.updatedAt,
    })),
  });
});

const createQuestionSchema = z.object({
  giftId: z.string().min(1),
  domain: z.enum(DOMAIN_KEYS),
  text: z.string().min(10).max(500),
  isReverseScored: z.boolean().optional().default(false),
});

router.post('/questions', async (req, res) => {
  const parsed = createQuestionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0]?.message ?? 'Invalid input.' });
  }
  const domain = await prisma.evidenceDomain.findUnique({ where: { key: parsed.data.domain } });
  if (!domain) return res.status(400).json({ error: 'Unknown evidence domain.' });

  const question = await prisma.question.create({
    data: {
      giftId: parsed.data.giftId,
      domainId: domain.id,
      text: parsed.data.text,
      isReverseScored: parsed.data.isReverseScored,
      createdById: req.user!.id,
    },
  });
  res.status(201).json(question);
});

const updateQuestionSchema = z.object({
  text: z.string().min(10).max(500).optional(),
  isReverseScored: z.boolean().optional(),
  isActive: z.boolean().optional(),
  domain: z.enum(DOMAIN_KEYS).optional(),
  giftId: z.string().min(1).optional(),
});

router.patch('/questions/:id', async (req, res) => {
  const parsed = updateQuestionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0]?.message ?? 'Invalid input.' });
  }

  const { domain, ...rest } = parsed.data;
  const data: Record<string, unknown> = { ...rest };
  if (domain) {
    const domainRow = await prisma.evidenceDomain.findUnique({ where: { key: domain } });
    if (!domainRow) return res.status(400).json({ error: 'Unknown evidence domain.' });
    data.domainId = domainRow.id;
  }

  try {
    const question = await prisma.question.update({ where: { id: req.params.id }, data });
    res.json(question);
  } catch {
    res.status(404).json({ error: 'Question not found.' });
  }
});

router.delete('/questions/:id', async (req, res) => {
  const responseCount = await prisma.response.count({ where: { questionId: req.params.id } });
  if (responseCount > 0) {
    const question = await prisma.question.update({
      where: { id: req.params.id },
      data: { isActive: false },
    });
    return res.json({ action: 'disabled', reason: 'Question has existing responses and cannot be deleted.', question });
  }
  try {
    await prisma.question.delete({ where: { id: req.params.id } });
    res.json({ action: 'deleted' });
  } catch {
    res.status(404).json({ error: 'Question not found.' });
  }
});

// ---------------------------------------------------------------------------
// Gifts
// ---------------------------------------------------------------------------

router.get('/gifts', async (_req, res) => {
  const gifts = await prisma.gift.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { profile: true, _count: { select: { questions: true } } },
  });
  res.json(gifts);
});

const createGiftSchema = z.object({
  key: z
    .string()
    .min(2)
    .max(50)
    .regex(/^[a-z][a-z0-9_-]*$/, 'Key must be lowercase, alphanumeric, dashes/underscores only.'),
  name: z.string().min(2).max(100),
  description: z.string().min(10).max(2000),
  sortOrder: z.number().int().optional().default(0),
});

router.post('/gifts', async (req, res) => {
  const parsed = createGiftSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0]?.message ?? 'Invalid input.' });
  }
  const existing = await prisma.gift.findUnique({ where: { key: parsed.data.key } });
  if (existing) return res.status(409).json({ error: 'A gift with this key already exists.' });

  const gift = await prisma.gift.create({
    data: {
      key: parsed.data.key,
      name: parsed.data.name,
      description: parsed.data.description,
      sortOrder: parsed.data.sortOrder,
      profile: {
        create: {
          evidenceLevelNarratives: {
            WEAK: { title: `${parsed.data.name} - Weak Evidence`, narrative: '', exemplars: [] },
            EMERGING: { title: `${parsed.data.name} - Emerging Evidence`, narrative: '', exemplars: [] },
            STRONG: { title: `${parsed.data.name} - Strong Evidence`, narrative: '', exemplars: [] },
            EXCEPTIONAL: { title: `${parsed.data.name} - Exceptional Evidence`, narrative: '', exemplars: [] },
          },
          shadowStrengths: { summary: '', risks: [] },
          ministryExpressions: [],
          professionalExpressions: [],
          volunteerExpressions: [],
          leadershipOpportunities: [],
        },
      },
    },
    include: { profile: true },
  });
  res.status(201).json(gift);
});

const updateGiftSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  description: z.string().min(10).max(2000).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  profile: z
    .object({
      evidenceLevelNarratives: z.any().optional(),
      shadowStrengths: z.any().optional(),
      ministryExpressions: z.array(z.string()).optional(),
      professionalExpressions: z.array(z.string()).optional(),
      volunteerExpressions: z.array(z.string()).optional(),
      leadershipOpportunities: z.array(z.string()).optional(),
    })
    .optional(),
});

router.patch('/gifts/:id', async (req, res) => {
  const parsed = updateGiftSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0]?.message ?? 'Invalid input.' });
  }
  const { profile, ...giftData } = parsed.data;

  try {
    const gift = await prisma.gift.update({
      where: { id: req.params.id },
      data: {
        ...giftData,
        ...(profile
          ? {
              profile: {
                update: profile,
              },
            }
          : {}),
      },
      include: { profile: true },
    });
    res.json(gift);
  } catch {
    res.status(404).json({ error: 'Gift not found.' });
  }
});

// ---------------------------------------------------------------------------
// Scoring weights
// ---------------------------------------------------------------------------

router.get('/scoring-weights', async (req, res) => {
  const giftId = typeof req.query.giftId === 'string' ? req.query.giftId : null;
  const domains = await prisma.evidenceDomain.findMany();
  const overrides = await prisma.scoringWeight.findMany({
    where: { giftId },
    include: { domain: true },
  });

  const overrideMap = new Map(overrides.map((o) => [o.domain.key, o.weight]));
  res.json(
    domains.map((d) => ({
      domain: d.key,
      defaultWeight: d.defaultWeight,
      effectiveWeight: overrideMap.get(d.key) ?? d.defaultWeight,
      isOverridden: overrideMap.has(d.key),
    })),
  );
});

const weightsSchema = z.object({
  giftId: z.string().min(1).nullable(),
  weights: z.object({
    SELF: z.number().min(0).max(1),
    HISTORICAL: z.number().min(0).max(1),
    EXTERNAL: z.number().min(0).max(1),
    PRACTICAL: z.number().min(0).max(1),
  }),
});

router.put('/scoring-weights', async (req, res) => {
  const parsed = weightsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0]?.message ?? 'Invalid input.' });
  }
  const { giftId, weights } = parsed.data;
  const sum = Object.values(weights).reduce((a, b) => a + b, 0);
  if (Math.abs(sum - 1) > 0.01) {
    return res.status(400).json({ error: `Evidence domain weights must sum to 1.0 (received ${sum.toFixed(3)}).` });
  }

  // ScoringWeight's compound unique index includes the nullable `giftId`
  // column, which Prisma's generated upsert-by-compound-key input cannot
  // target directly (it requires a non-null giftId). Find-then-write
  // instead so global (giftId = null) weight rows work the same as
  // per-gift overrides.
  const domains = await prisma.evidenceDomain.findMany();
  for (const d of domains) {
    const weight = weights[d.key as keyof typeof weights];
    const existing = await prisma.scoringWeight.findFirst({ where: { giftId, domainId: d.id } });
    if (existing) {
      await prisma.scoringWeight.update({
        where: { id: existing.id },
        data: { weight, updatedById: req.user!.id },
      });
    } else {
      await prisma.scoringWeight.create({
        data: { giftId, domainId: d.id, weight, updatedById: req.user!.id },
      });
    }
  }

  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// Analytics
// ---------------------------------------------------------------------------

router.get('/analytics', async (_req, res) => {
  const [totalUsers, totalStarted, totalCompleted, giftScores, confidenceScores] = await Promise.all([
    prisma.user.count({ where: { role: 'PARTICIPANT' } }),
    prisma.assessment.count(),
    prisma.assessment.count({ where: { status: 'COMPLETED' } }),
    prisma.giftScore.findMany({ include: { gift: true } }),
    prisma.purposeConfidenceScore.findMany(),
  ]);

  const byGift = new Map<string, { name: string; scores: number[]; levelCounts: Record<string, number> }>();
  giftScores.forEach((gs) => {
    if (!byGift.has(gs.giftId)) {
      byGift.set(gs.giftId, { name: gs.gift.name, scores: [], levelCounts: {} });
    }
    const entry = byGift.get(gs.giftId)!;
    entry.scores.push(gs.weightedScore);
    entry.levelCounts[gs.evidenceLevel] = (entry.levelCounts[gs.evidenceLevel] ?? 0) + 1;
  });

  const giftAnalytics = Array.from(byGift.values()).map((g) => ({
    giftName: g.name,
    averageScore: g.scores.length ? round(g.scores.reduce((a, b) => a + b, 0) / g.scores.length) : 0,
    evidenceLevelDistribution: g.levelCounts,
    sampleSize: g.scores.length,
  }));

  const confidenceLevelDistribution: Record<string, number> = {};
  confidenceScores.forEach((c) => {
    confidenceLevelDistribution[c.level] = (confidenceLevelDistribution[c.level] ?? 0) + 1;
  });

  const avgConsistency = average(confidenceScores.map((c) => c.consistencyFactor));
  const avgReliability = average(confidenceScores.map((c) => c.reliabilityFactor));
  const avgConfidenceScore = average(confidenceScores.map((c) => c.score));

  res.json({
    totalParticipants: totalUsers,
    totalAssessmentsStarted: totalStarted,
    totalAssessmentsCompleted: totalCompleted,
    completionRate: totalStarted > 0 ? round((totalCompleted / totalStarted) * 100) : 0,
    giftAnalytics,
    confidenceLevelDistribution,
    reliability: {
      averageConsistencyFactor: round(avgConsistency),
      averageReliabilityFactor: round(avgReliability),
      averageConfidenceScore: round(avgConfidenceScore),
    },
  });
});

router.get('/export', async (_req, res) => {
  const assessments = await prisma.assessment.findMany({
    where: { status: 'COMPLETED' },
    include: {
      user: true,
      giftScores: { include: { gift: true }, orderBy: { rank: 'asc' } },
      confidenceScore: true,
    },
    orderBy: { completedAt: 'desc' },
  });

  const header = [
    'assessmentId',
    'participantEmail',
    'completedAt',
    'topGift',
    'topGiftScore',
    'topGiftEvidenceLevel',
    'confidenceScore',
    'confidenceLevel',
  ];
  const rows = assessments.map((a) => {
    const top = a.giftScores[0];
    return [
      a.id,
      a.user.email,
      a.completedAt?.toISOString() ?? '',
      top?.gift.name ?? '',
      top?.weightedScore ?? '',
      top?.evidenceLevel ?? '',
      a.confidenceScore?.score ?? '',
      a.confidenceScore?.level ?? '',
    ];
  });

  const csv = [header, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="pdp-assessments-export.csv"');
  res.send(csv);
});

function csvEscape(value: unknown): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function round(value: number, precision = 2): number {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}

export default router;
