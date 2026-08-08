import PDFDocument from 'pdfkit';
import { AssessmentResultsDto } from './resultsService';

const BRAND_PURPLE = '#5b21b6';
const INK = '#1f2937';
const MUTED = '#6b7280';
const LIGHT_BG = '#f3f0fb';
const PAGE_MARGIN = 54;

const BIBLICAL_REFLECTION_PASSAGES = [
  { reference: '1 Corinthians 12:4-11', theme: 'Gifts are varied, Spirit-given, and meant for the common good.' },
  { reference: 'Romans 12:4-8', theme: 'Every member of the body has a distinct function to exercise faithfully.' },
  { reference: 'Matthew 25:14-30', theme: 'Stewardship: what is entrusted to us is meant to be developed, not buried.' },
  { reference: '1 Peter 4:10-11', theme: 'Gifts are received in order to be used in service to others.' },
];

function evidenceLevelLabel(level: string): string {
  return { WEAK: 'Weak Evidence', EMERGING: 'Emerging Evidence', STRONG: 'Strong Evidence', EXCEPTIONAL: 'Exceptional Evidence' }[
    level
  ] as string;
}

function confidenceLevelLabel(level: string): string {
  return { LOW: 'Low Confidence', MODERATE: 'Moderate Confidence', HIGH: 'High Confidence', VERY_HIGH: 'Very High Confidence' }[
    level
  ] as string;
}

export function generateReportPdfBuffer(dto: AssessmentResultsDto): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'LETTER', margin: PAGE_MARGIN, bufferPages: true });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    renderCoverAndSummary(doc, dto);
    renderGiftRankings(doc, dto);
    renderConfidenceScore(doc, dto);
    renderEvidenceMap(doc, dto);
    dto.giftResults.forEach((gift) => renderGiftDeepDive(doc, gift));
    renderBiblicalReflection(doc, dto);
    renderPurposeHypothesis(doc, dto);
    renderExpressionSuggestions(doc, dto);
    renderDevelopmentPlan(doc, dto);
    renderFootnote(doc);

    doc.end();
  });
}

function sectionHeading(doc: PDFKit.PDFDocument, title: string) {
  checkPageBreak(doc, 90);
  doc.moveDown(1.2);
  const boxHeight = 26;
  const headingY = doc.y;
  const width = doc.page.width - doc.page.margins.left - doc.page.margins.right;
  doc.rect(doc.page.margins.left, headingY, width, boxHeight).fill(LIGHT_BG);
  doc
    .fillColor(BRAND_PURPLE)
    .fontSize(14)
    .font('Helvetica-Bold')
    .text(title, doc.page.margins.left + 10, headingY + 6, { width: width - 20 });
  // .rect()/.fill() and positioned .text() calls do not advance PDFKit's
  // text cursor, so it must be set explicitly past the box before the
  // section body resumes with normal flowing text.
  doc.x = doc.page.margins.left;
  doc.y = headingY + boxHeight + 10;
  doc.fillColor(INK).font('Helvetica').fontSize(10.5);
}

function renderCoverAndSummary(doc: PDFKit.PDFDocument, dto: AssessmentResultsDto) {
  doc.fillColor(BRAND_PURPLE).fontSize(26).font('Helvetica-Bold').text('Purpose Discovery Platform', { align: 'left' });
  doc.fillColor(MUTED).fontSize(13).font('Helvetica').text('Discovery One: Gift Discovery Report', { align: 'left' });
  doc.moveDown(0.4);
  doc
    .fillColor(MUTED)
    .fontSize(10)
    .text(`Prepared for ${dto.participant.name} (${dto.participant.email})`)
    .text(`Completed: ${dto.completedAt ? new Date(dto.completedAt).toLocaleDateString() : 'In progress'}`);

  sectionHeading(doc, 'Executive Summary');
  const top = dto.giftResults.find((g) => g.rank === 1);
  doc.text(
    'This report never claims to reveal God\'s will. It summarizes the observable evidence collected across ' +
      'four permanent evidence domains - Self, Historical, External, and Practical - and translates that ' +
      'evidence into a testable purpose hypothesis you can examine through Scripture, prayer, community, and service.',
    { align: 'left' },
  );
  doc.moveDown(0.5);
  if (top) {
    doc.font('Helvetica-Bold').text(`Strongest evidence pattern: ${top.giftName} (${evidenceLevelLabel(top.evidenceLevel)})`);
    doc.font('Helvetica').text(top.inference.supportingEvidenceSummary);
  }
  if (dto.confidence) {
    doc.moveDown(0.3);
    doc.font('Helvetica-Bold').text(`Purpose Confidence: ${confidenceLevelLabel(dto.confidence.level)} (${dto.confidence.score}/100)`);
  }
}

function renderGiftRankings(doc: PDFKit.PDFDocument, dto: AssessmentResultsDto) {
  sectionHeading(doc, 'Gift Rankings');
  const chartX = doc.page.margins.left;
  const chartWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right - 140;
  const barHeight = 16;
  const gap = 12;
  let y = doc.y + 4;

  dto.giftResults
    .slice()
    .sort((a, b) => a.rank - b.rank)
    .forEach((gift) => {
      const widthPx = (gift.weightedScore / 5) * chartWidth;
      doc.fontSize(9.5).fillColor(INK).font('Helvetica-Bold').text(`#${gift.rank} ${gift.giftName}`, chartX, y, { width: 130 });
      doc.rect(chartX + 140, y, chartWidth, barHeight).fill('#e5e7eb');
      doc.rect(chartX + 140, y, widthPx, barHeight).fill(BRAND_PURPLE);
      doc
        .fillColor(INK)
        .font('Helvetica')
        .fontSize(9)
        .text(`${gift.weightedScore.toFixed(2)} / 5 - ${evidenceLevelLabel(gift.evidenceLevel)}`, chartX + 146 + widthPx, y + 3);
      y += barHeight + gap;
    });
  doc.y = y;
}

function renderConfidenceScore(doc: PDFKit.PDFDocument, dto: AssessmentResultsDto) {
  if (!dto.confidence) return;
  sectionHeading(doc, 'Purpose Confidence Score');
  doc.font('Helvetica-Bold').fontSize(12).text(`${confidenceLevelLabel(dto.confidence.level)} - ${dto.confidence.score} / 100`);
  doc.moveDown(0.3);
  doc.font('Helvetica').fontSize(10).text(dto.confidence.explanation);
  doc.moveDown(0.4);
  const factors: [string, number][] = [
    ['Response consistency', dto.confidence.factors.consistencyFactor],
    ['Cross-domain agreement', dto.confidence.factors.crossDomainAgreementFactor],
    ['External confirmation', dto.confidence.factors.externalConfirmationFactor],
    ['Practical fruit', dto.confidence.factors.practicalFruitFactor],
    ['Internal reliability', dto.confidence.factors.reliabilityFactor],
  ];
  factors.forEach(([label, value]) => {
    doc.fontSize(9).font('Helvetica').text(`${label}: ${value}/100`);
  });
}

function renderEvidenceMap(doc: PDFKit.PDFDocument, dto: AssessmentResultsDto) {
  sectionHeading(doc, 'Evidence Map');
  doc.fontSize(10).text('Domain-by-domain evidence strength (1-5 scale) for every measured gift.');
  doc.moveDown(0.4);

  const domains: { key: 'SELF' | 'HISTORICAL' | 'EXTERNAL' | 'PRACTICAL'; label: string }[] = [
    { key: 'SELF', label: 'Self' },
    { key: 'HISTORICAL', label: 'Historical' },
    { key: 'EXTERNAL', label: 'External' },
    { key: 'PRACTICAL', label: 'Practical' },
  ];

  dto.giftResults
    .slice()
    .sort((a, b) => a.rank - b.rank)
    .forEach((gift) => {
      checkPageBreak(doc, 70);
      doc.font('Helvetica-Bold').fontSize(10).text(gift.giftName);
      const startX = doc.page.margins.left;
      let y = doc.y + 2;
      domains.forEach((d) => {
        const value = gift.domainAverages[d.key];
        const width = 200;
        doc.fontSize(8.5).font('Helvetica').fillColor(MUTED).text(d.label, startX, y, { width: 70 });
        doc.rect(startX + 72, y, width, 10).fill('#e5e7eb');
        doc.rect(startX + 72, y, (value / 5) * width, 10).fill(BRAND_PURPLE);
        doc.fillColor(INK).text(value.toFixed(2), startX + 72 + width + 6, y - 1);
        y += 14;
      });
      doc.y = y + 4;
    });
}

function renderGiftDeepDive(doc: PDFKit.PDFDocument, gift: AssessmentResultsDto['giftResults'][number]) {
  sectionHeading(doc, `${gift.giftName}: Behavioral, Historical, External & Practical Patterns`);
  doc.font('Helvetica-Bold').fontSize(11).text(gift.inference.levelTitle);
  doc.font('Helvetica').fontSize(10).text(gift.inference.narrative);
  if (gift.inference.exemplars.length > 0) {
    doc.moveDown(0.2);
    doc.font('Helvetica-Oblique').fontSize(9).fillColor(MUTED).text(`Examples: ${gift.inference.exemplars.join(', ')}`);
    if (gift.inference.exemplarDisclaimer) {
      doc.fontSize(8).text(gift.inference.exemplarDisclaimer);
    }
    doc.fillColor(INK);
  }
  doc.moveDown(0.4);
  gift.inference.domainEvidence.forEach((d) => {
    doc
      .fontSize(9.5)
      .font('Helvetica-Bold')
      .fillColor(d.isSupporting ? BRAND_PURPLE : MUTED)
      .text(`${d.isSupporting ? 'Supporting' : 'Growth area'} - ${d.domain}: `, { continued: true })
      .font('Helvetica')
      .fillColor(INK)
      .text(d.text);
  });

  if (gift.shadowStrengths) {
    doc.moveDown(0.4);
    doc.font('Helvetica-Bold').fontSize(10).text('Shadow Strengths');
    doc.font('Helvetica').fontSize(9.5).text(gift.shadowStrengths.summary);
    gift.shadowStrengths.risks.forEach((risk) => {
      doc.moveDown(0.15);
      doc.font('Helvetica-Bold').fontSize(9.5).text(`- ${risk.name}: `, { continued: true }).font('Helvetica').text(risk.description);
      doc.font('Helvetica-Oblique').fontSize(9).fillColor(MUTED).text(`   Develop: ${risk.developmentAdvice}`);
      doc.fillColor(INK);
    });
  }
}

function renderBiblicalReflection(doc: PDFKit.PDFDocument, _dto: AssessmentResultsDto) {
  sectionHeading(doc, 'Biblical Reflection');
  doc
    .fontSize(10)
    .text(
      'Scripture consistently frames gifts as varied, Spirit-given, and entrusted for the sake of others - never ' +
        'as a private possession or a complete map of God\'s will. These passages are offered for prayerful reflection, ' +
        'not as proof texts for any specific conclusion in this report.',
    );
  doc.moveDown(0.3);
  BIBLICAL_REFLECTION_PASSAGES.forEach((p) => {
    doc.font('Helvetica-Bold').fontSize(9.5).text(`- ${p.reference}: `, { continued: true }).font('Helvetica').text(p.theme);
  });
}

function renderPurposeHypothesis(doc: PDFKit.PDFDocument, dto: AssessmentResultsDto) {
  sectionHeading(doc, 'Purpose Hypothesis');
  doc.font('Helvetica').fontSize(10.5).text(dto.purposeHypothesis);
  doc.moveDown(0.5);
  doc.font('Helvetica-Bold').fontSize(10).text('Framework: Identity, Calling, Roles, Assignments, Career & Hypothesis');
  dto.frameworkDistinctions.forEach((d) => {
    doc.moveDown(0.15);
    doc.font('Helvetica-Bold').fontSize(9.5).text(`${d.term}: `, { continued: true }).font('Helvetica').text(d.explanation);
  });
}

function renderExpressionSuggestions(doc: PDFKit.PDFDocument, dto: AssessmentResultsDto) {
  const suggested = dto.suggestedExpressions;
  if (!suggested) return;
  sectionHeading(doc, 'Suggested Expressions');
  const groups: [string, string[]][] = [
    ['Ministry Expressions', suggested.ministryExpressions],
    ['Professional Expressions', suggested.professionalExpressions],
    ['Volunteer Expressions', suggested.volunteerExpressions],
    ['Leadership Opportunities', suggested.leadershipOpportunities],
  ];
  groups.forEach(([label, items]) => {
    checkPageBreak(doc, 60);
    doc.font('Helvetica-Bold').fontSize(10).text(label);
    items.forEach((item: string) => doc.font('Helvetica').fontSize(9.5).text(`- ${item}`));
    doc.moveDown(0.3);
  });
}

function renderDevelopmentPlan(doc: PDFKit.PDFDocument, dto: AssessmentResultsDto) {
  if (!dto.actionPlan) return;
  sectionHeading(doc, 'Automatic Action Plan');

  const block = (label: string, items: string[]) => {
    checkPageBreak(doc, 60);
    doc.font('Helvetica-Bold').fontSize(10).text(label);
    items.forEach((item) => doc.font('Helvetica').fontSize(9.5).text(`- ${item}`));
    doc.moveDown(0.3);
  };

  block('30-Day Growth Plan', dto.actionPlan.thirtyDay);
  block('90-Day Growth Plan', dto.actionPlan.ninetyDay);
  block('Recommended Books', dto.actionPlan.books);
  block('Recommended Courses', dto.actionPlan.courses);
  block('Mentor Profiles to Seek Out', dto.actionPlan.mentors);
  block('Serving Opportunities', dto.actionPlan.servingOpportunities);
  block('Reflection Questions', dto.actionPlan.reflectionQuestions);
  block('Prayer Focus', dto.actionPlan.prayerFocus);
  block('Skill-Building Plan', dto.actionPlan.skillBuildingPlan);
  block('Evidence Collection Plan', dto.actionPlan.evidenceCollectionPlan);
  block('Accountability Recommendations', dto.actionPlan.accountabilityRecommendations);
}

function renderFootnote(doc: PDFKit.PDFDocument) {
  sectionHeading(doc, 'Next Development Steps');
  doc
    .fontSize(10)
    .text(
      'This report is a working conclusion, not a final declaration. Test the purpose hypothesis above through ' +
        'Scripture, prayer, trusted community, and continued service - then revisit this assessment as new evidence accumulates.',
    );
}

function checkPageBreak(doc: PDFKit.PDFDocument, minSpace: number) {
  const bottom = doc.page.height - doc.page.margins.bottom;
  if (doc.y + minSpace > bottom) {
    doc.addPage();
  }
}
