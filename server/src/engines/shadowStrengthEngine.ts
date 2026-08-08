import { GiftKey } from '../data/questionBank';
import { GIFT_PROFILES, ShadowStrengths } from '../data/giftProfiles';
import { EvidenceLevelKey } from './types';

/**
 * Shadow strengths are only meaningful once a gift shows at least
 * emerging evidence - warning someone about "overuse" of a capacity
 * with no evidence yet would not be grounded in anything real.
 */
const MIN_LEVEL_FOR_SHADOW: EvidenceLevelKey[] = ['EMERGING', 'STRONG', 'EXCEPTIONAL'];

export function getShadowStrengths(giftKey: GiftKey, evidenceLevel: EvidenceLevelKey): ShadowStrengths | null {
  if (!MIN_LEVEL_FOR_SHADOW.includes(evidenceLevel)) return null;
  return GIFT_PROFILES[giftKey].shadowStrengths;
}
