import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth';
import {
  AssessmentError,
  createAssessment,
  getAssessmentForTaking,
  saveResponses,
  submitAssessment,
} from '../services/assessmentService';
import { buildAssessmentResultsDto } from '../services/resultsService';
import { getOrGenerateReport } from '../services/reportService';
import { readReportPdf } from '../services/storageService';
import { sendReportEmail } from '../services/emailService';
import { prisma } from '../lib/prisma';

const router = Router();

function handleError(res: import('express').Response, err: unknown) {
  if (err instanceof AssessmentError) {
    return res.status(err.status).json({ error: err.message });
  }
  // eslint-disable-next-line no-console
  console.error(err);
  return res.status(500).json({ error: 'Unexpected server error.' });
}

router.get('/', requireAuth, async (req, res) => {
  const assessments = await prisma.assessment.findMany({
    where: { userId: req.user!.id },
    orderBy: { startedAt: 'desc' },
    include: {
      giftScores: { include: { gift: true }, orderBy: { rank: 'asc' }, take: 1 },
      confidenceScore: true,
    },
  });

  res.json(
    assessments.map((a) => ({
      id: a.id,
      status: a.status,
      startedAt: a.startedAt,
      completedAt: a.completedAt,
      topGift: a.giftScores[0] ? { name: a.giftScores[0].gift.name, evidenceLevel: a.giftScores[0].evidenceLevel } : null,
      confidence: a.confidenceScore ? { score: a.confidenceScore.score, level: a.confidenceScore.level } : null,
    })),
  );
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const assessment = await createAssessment(req.user!.id);
    res.status(201).json(assessment);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/:id', requireAuth, async (req, res) => {
  try {
    const assessment = await prisma.assessment.findUnique({ where: { id: req.params.id } });
    if (!assessment || assessment.userId !== req.user!.id) {
      return res.status(404).json({ error: 'Assessment not found.' });
    }
    if (assessment.status === 'IN_PROGRESS') {
      const inProgress = await getAssessmentForTaking(req.params.id, req.user!.id);
      return res.json(inProgress);
    }
    const results = await buildAssessmentResultsDto(req.params.id);
    res.json(results);
  } catch (err) {
    handleError(res, err);
  }
});

const responsesSchema = z.object({
  responses: z
    .array(
      z.object({
        questionId: z.string().min(1),
        value: z.number().int().min(1).max(5),
      }),
    )
    .min(1)
    .max(40),
});

router.put('/:id/responses', requireAuth, async (req, res) => {
  const parsed = responsesSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0]?.message ?? 'Invalid input.' });
  }
  try {
    const result = await saveResponses(req.params.id, req.user!.id, parsed.data.responses);
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/submit', requireAuth, async (req, res) => {
  try {
    const results = await submitAssessment(req.params.id, req.user!.id);
    res.json(results);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/:id/results', requireAuth, async (req, res) => {
  try {
    const assessment = await prisma.assessment.findUnique({ where: { id: req.params.id } });
    if (!assessment || assessment.userId !== req.user!.id) {
      return res.status(404).json({ error: 'Assessment not found.' });
    }
    if (assessment.status !== 'COMPLETED') {
      return res.status(409).json({ error: 'This assessment has not been completed yet.' });
    }
    const results = await buildAssessmentResultsDto(req.params.id);
    res.json(results);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/:id/report', requireAuth, async (req, res) => {
  try {
    const assessment = await prisma.assessment.findUnique({ where: { id: req.params.id } });
    if (!assessment || assessment.userId !== req.user!.id) {
      return res.status(404).json({ error: 'Assessment not found.' });
    }
    if (assessment.status !== 'COMPLETED') {
      return res.status(409).json({ error: 'This assessment has not been completed yet.' });
    }
    const forceRegenerate = req.query.regenerate === 'true';
    const report = await getOrGenerateReport(req.params.id, forceRegenerate);
    const buffer = await readReportPdf(report.filePath);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="gift-discovery-report-${req.params.id}.pdf"`);
    res.send(buffer);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/:id/report/email', requireAuth, async (req, res) => {
  try {
    const assessment = await prisma.assessment.findUnique({ where: { id: req.params.id }, include: { user: true } });
    if (!assessment || assessment.userId !== req.user!.id) {
      return res.status(404).json({ error: 'Assessment not found.' });
    }
    if (assessment.status !== 'COMPLETED') {
      return res.status(409).json({ error: 'This assessment has not been completed yet.' });
    }
    await getOrGenerateReport(req.params.id);
    const result = await sendReportEmail({
      to: assessment.user.email,
      participantName: assessment.user.name,
      reportDownloadUrl: `${req.protocol}://${req.get('host')}/api/assessments/${req.params.id}/report`,
    });
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

export default router;
