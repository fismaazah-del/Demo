import { prisma } from '../lib/prisma';
import { buildAssessmentResultsDto } from './resultsService';
import { generateReportPdfBuffer } from './pdfReportService';
import { storeReportPdf } from './storageService';

export async function getOrGenerateReport(assessmentId: string, forceRegenerate = false) {
  const existing = await prisma.report.findUnique({ where: { assessmentId } });
  if (existing && !forceRegenerate) {
    return existing;
  }

  const dto = await buildAssessmentResultsDto(assessmentId);
  if (dto.status !== 'COMPLETED') {
    throw new Error('Cannot generate a report for an assessment that is not yet completed.');
  }

  const buffer = await generateReportPdfBuffer(dto);
  const fileName = `${assessmentId}.pdf`;
  const filePath = await storeReportPdf(fileName, buffer);

  return prisma.report.upsert({
    where: { assessmentId },
    create: { assessmentId, filePath },
    update: { filePath, generatedAt: new Date() },
  });
}
