import { PrismaClient } from '@prisma/client';
import { GIFT_DEFINITIONS, QUESTION_BANK, GiftKey } from '../src/data/questionBank';
import { GIFT_PROFILES } from '../src/data/giftProfiles';

const prisma = new PrismaClient();

const EVIDENCE_DOMAINS = [
  {
    key: 'SELF' as const,
    name: 'Self Evidence',
    description: 'Personal experiences, natural tendencies, repeated enjoyment, high energy, confidence, and ease of learning.',
  },
  {
    key: 'HISTORICAL' as const,
    name: 'Historical Evidence',
    description: 'Patterns across childhood, teen years, and adulthood - repeated responsibilities, life patterns, successes, failures, volunteer work, church, employment, and education.',
  },
  {
    key: 'EXTERNAL' as const,
    name: 'External Evidence',
    description: 'Repeated observations, recognition, awards, and trusted feedback from family, friends, pastors, managers, teachers, mentors, and coworkers.',
  },
  {
    key: 'PRACTICAL' as const,
    name: 'Practical Evidence',
    description: 'Observable results and real impact - problems solved, projects completed, lives influenced, organizations improved, and people helped.',
  },
];

async function main() {
  console.log('Seeding evidence domains...');
  const domainByKey = new Map<string, { id: string }>();
  for (const d of EVIDENCE_DOMAINS) {
    const domain = await prisma.evidenceDomain.upsert({
      where: { key: d.key },
      create: { key: d.key, name: d.name, description: d.description, defaultWeight: 0.25 },
      update: { name: d.name, description: d.description },
    });
    domainByKey.set(d.key, domain);
  }

  console.log('Seeding gifts and gift profiles...');
  const giftByKey = new Map<GiftKey, { id: string }>();
  for (const [key, def] of Object.entries(GIFT_DEFINITIONS) as [GiftKey, (typeof GIFT_DEFINITIONS)[GiftKey]][]) {
    const gift = await prisma.gift.upsert({
      where: { key },
      create: { key, name: def.name, description: def.description, sortOrder: def.sortOrder },
      update: { name: def.name, description: def.description, sortOrder: def.sortOrder },
    });
    giftByKey.set(key, gift);

    const profile = GIFT_PROFILES[key];
    await prisma.giftProfile.upsert({
      where: { giftId: gift.id },
      create: {
        giftId: gift.id,
        evidenceLevelNarratives: profile.evidenceLevelNarratives,
        shadowStrengths: profile.shadowStrengths,
        ministryExpressions: profile.ministryExpressions,
        professionalExpressions: profile.professionalExpressions,
        volunteerExpressions: profile.volunteerExpressions,
        leadershipOpportunities: profile.leadershipOpportunities,
      },
      update: {
        evidenceLevelNarratives: profile.evidenceLevelNarratives,
        shadowStrengths: profile.shadowStrengths,
        ministryExpressions: profile.ministryExpressions,
        professionalExpressions: profile.professionalExpressions,
        volunteerExpressions: profile.volunteerExpressions,
        leadershipOpportunities: profile.leadershipOpportunities,
      },
    });
  }

  console.log('Seeding 200-question bank...');
  let created = 0;
  let skipped = 0;
  for (const [key, questions] of Object.entries(QUESTION_BANK) as [GiftKey, (typeof QUESTION_BANK)[GiftKey]][]) {
    const gift = giftByKey.get(key)!;
    for (const q of questions) {
      const domain = domainByKey.get(q.domain)!;
      const existing = await prisma.question.findFirst({ where: { giftId: gift.id, text: q.text } });
      if (existing) {
        skipped++;
        continue;
      }
      await prisma.question.create({
        data: {
          giftId: gift.id,
          domainId: domain.id,
          text: q.text,
          isReverseScored: Boolean(q.reverse),
        },
      });
      created++;
    }
  }
  console.log(`Questions: ${created} created, ${skipped} already present.`);

  console.log('Seeding admin user...');
  await prisma.user.upsert({
    where: { email: 'admin@purposediscovery.app' },
    create: { email: 'admin@purposediscovery.app', name: 'PDP Admin', role: 'ADMIN' },
    update: { role: 'ADMIN' },
  });

  console.log('Seed complete.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
