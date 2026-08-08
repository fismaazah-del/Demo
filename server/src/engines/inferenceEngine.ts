import { EvidenceDomainKey, GiftKey } from '../data/questionBank';
import { EXEMPLAR_DISCLAIMER, GIFT_PROFILES } from '../data/giftProfiles';
import { DomainAverages, EvidenceLevelKey } from './types';

const SUPPORTING_EVIDENCE_THRESHOLD = 3.0;

const DOMAIN_EVIDENCE_TEMPLATES: Record<EvidenceDomainKey, (giftName: string) => string> = {
  SELF: (giftName) =>
    `You consistently report strong personal energy, confidence, and enjoyment connected to ${giftName.toLowerCase()}.`,
  HISTORICAL: (giftName) =>
    `Your history across different seasons of life shows a repeated pattern of ${giftName.toLowerCase()}-related responsibilities and experiences.`,
  EXTERNAL: () =>
    `People who know you - family, coworkers, mentors, teachers, or leaders - have independently recognized this pattern in you.`,
  PRACTICAL: (giftName) =>
    `You can point to real, observable outcomes connected to ${giftName.toLowerCase()} - problems solved, people helped, or measurable results produced.`,
};

const DOMAIN_GROWTH_TEMPLATES: Record<EvidenceDomainKey, (giftName: string) => string> = {
  SELF: () => 'Your own sense of enjoyment and ease in this area is still emerging - worth paying attention to going forward.',
  HISTORICAL: () => 'Your life history does not yet show a strong repeated pattern here - it may be newer territory for you.',
  EXTERNAL: () => 'Few people around you have specifically named this pattern yet - external confirmation is still limited.',
  PRACTICAL: () => 'There is not yet a strong track record of observable results in this area - practical fruit is still limited.',
};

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

/**
 * Never returns a bare number. Every gift score is translated into an
 * evidence-based, explainable inference: which domains support it, which
 * domains are still thin, and language a participant can recognize
 * themselves in.
 */
export function buildGiftInference(
  giftKey: GiftKey,
  giftName: string,
  evidenceLevel: EvidenceLevelKey,
  domainAverages: DomainAverages,
): GiftInference {
  const profile = GIFT_PROFILES[giftKey];
  const levelContent = profile.evidenceLevelNarratives[evidenceLevel];

  const domainEvidence: DomainEvidenceLine[] = (Object.keys(domainAverages) as EvidenceDomainKey[]).map(
    (domain) => {
      const isSupporting = domainAverages[domain] >= SUPPORTING_EVIDENCE_THRESHOLD;
      const text = isSupporting
        ? DOMAIN_EVIDENCE_TEMPLATES[domain](giftName)
        : DOMAIN_GROWTH_TEMPLATES[domain](giftName);
      return { domain, isSupporting, text };
    },
  );

  const supportingCount = domainEvidence.filter((d) => d.isSupporting).length;
  const supportingEvidenceSummary =
    supportingCount === 4
      ? `Evidence suggests a recurring ${giftName.toLowerCase()} capacity, confirmed across all four evidence domains.`
      : supportingCount >= 2
        ? `Evidence suggests a recurring ${giftName.toLowerCase()} capacity, supported by ${supportingCount} of the 4 evidence domains.`
        : `Evidence for a recurring ${giftName.toLowerCase()} capacity is still limited, with support from only ${supportingCount} of the 4 evidence domains.`;

  return {
    giftKey,
    giftName,
    evidenceLevel,
    levelTitle: levelContent.title,
    narrative: levelContent.narrative,
    exemplars: levelContent.exemplars,
    exemplarDisclaimer: levelContent.exemplars.length > 0 ? EXEMPLAR_DISCLAIMER : null,
    domainEvidence,
    supportingEvidenceSummary,
  };
}
