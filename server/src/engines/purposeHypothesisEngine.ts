import { GiftKey } from '../data/questionBank';
import { GIFT_PROFILES } from '../data/giftProfiles';
import { EvidenceLevelKey } from './types';

export interface RankedGiftSummary {
  giftKey: GiftKey;
  giftName: string;
  evidenceLevel: EvidenceLevelKey;
  weightedScore: number;
  rank: number;
}

const GIFT_RESOURCES: Record<
  GiftKey,
  { books: string[]; courses: string[]; mentors: string[] }
> = {
  leadership: {
    books: [
      'The Advantage - Patrick Lencioni',
      'Spiritual Leadership - J. Oswald Sanders',
      'Multipliers - Liz Wiseman',
    ],
    courses: [
      'A local or online leadership-development course',
      'A church-based leadership training track',
    ],
    mentors: [
      'A leader at least one stage ahead of you in experience',
      'A pastor or ministry leader who can speak into your character as you lead',
    ],
  },
  teaching: {
    books: [
      'Teaching to Change Lives - Howard Hendricks',
      'Make It Stick - Peter C. Brown',
      'The Skillful Teacher - Jon Saphier',
    ],
    courses: [
      'A teaching or instructional-design course',
      'A church discipleship-training track',
    ],
    mentors: [
      'An experienced teacher or trainer willing to observe and critique you',
      'A mentor who can help you turn knowledge into a clear, teachable lesson',
    ],
  },
  innovation: {
    books: [
      'Creative Confidence - Tom and David Kelley',
      "The Innovator's Dilemma - Clayton Christensen",
      'Where Good Ideas Come From - Steven Johnson',
    ],
    courses: [
      'A design-thinking or product-development course',
      'An entrepreneurship or prototyping workshop',
    ],
    mentors: [
      'An experienced innovator or entrepreneur who has shipped real things',
      'A mentor strong in follow-through who can help you finish what you start',
    ],
  },
  analysis: {
    books: [
      'Thinking, Fast and Slow - Daniel Kahneman',
      'How to Measure Anything - Douglas Hubbard',
      'The Halo Effect - Phil Rosenzweig',
    ],
    courses: [
      'A data-analysis or research-methods course',
      'A course in program evaluation or auditing',
    ],
    mentors: [
      'An experienced analyst, researcher, or auditor',
      'A mentor who can help you turn analysis into decisive action',
    ],
  },
};

export function buildPurposeHypothesis(rankedGifts: RankedGiftSummary[]): string {
  const [primary, secondary] = rankedGifts;
  const primaryStrong = primary && (primary.evidenceLevel === 'STRONG' || primary.evidenceLevel === 'EXCEPTIONAL');
  const secondaryStrong =
    secondary && (secondary.evidenceLevel === 'STRONG' || secondary.evidenceLevel === 'EXCEPTIONAL');

  if (!primary || primary.evidenceLevel === 'WEAK') {
    return (
      'Based on the current evidence collected, no gift showed strong enough convergence to support a ' +
      'confident purpose hypothesis yet. That is a normal and useful result - it points toward gathering ' +
      'more evidence through new experiences, service, and honest feedback from people who know you well, ' +
      'rather than toward a conclusion about who you are.'
    );
  }

  if (secondaryStrong && primaryStrong) {
    return (
      `Based on the current evidence collected, one testable purpose hypothesis is that you are being shaped ` +
      `to serve at the intersection of ${primary.giftName.toLowerCase()} and ${secondary.giftName.toLowerCase()} - ` +
      `using ${primary.giftName.toLowerCase()} to move people and ${secondary.giftName.toLowerCase()} to shape ` +
      `how well that effort is executed. This is a working conclusion, not a final one - it should be tested ` +
      `through Scripture, prayer, community, and continued service, and refined as more evidence accumulates.`
    );
  }

  return (
    `Based on the current evidence collected, one testable purpose hypothesis is that a meaningful part of ` +
    `your purpose involves exercising your ${primary.giftName.toLowerCase()} capacity in service of others. ` +
    `This is a working conclusion, not a final one - it should be tested through Scripture, prayer, community, ` +
    `and continued service, and refined as more evidence accumulates.`
  );
}

export const PURPOSE_FRAMEWORK_DISTINCTIONS = [
  {
    term: 'Identity',
    explanation:
      'Who you are in Christ - unchanging, not measured by this or any assessment.',
  },
  {
    term: 'General Christian Calling',
    explanation:
      'The calling shared by every believer: to love God, love others, and make disciples. Not unique to you.',
  },
  {
    term: 'Roles',
    explanation:
      'The ongoing responsibilities you carry - spouse, parent, employee, church member - regardless of gifting.',
  },
  {
    term: 'Assignments',
    explanation:
      'Specific, often time-bound tasks you take on - a project, a season of ministry, a job.',
  },
  {
    term: 'Career',
    explanation:
      'The vocational path you pursue for income and contribution, which may or may not directly express your top gifts.',
  },
  {
    term: 'Purpose Hypothesis',
    explanation:
      'A present, evidence-based, testable working conclusion about how your gifts may be meant to serve others - ' +
      'always open to refinement as more evidence is gathered, never a final declaration of God\'s will.',
  },
];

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

export function buildActionPlan(giftKey: GiftKey, giftName: string): ActionPlan {
  const profile = GIFT_PROFILES[giftKey];
  const resources = GIFT_RESOURCES[giftKey];

  return {
    thirtyDay: [
      `Read the first half of "${resources.books[0]}" and note two ideas that describe patterns you recognize in yourself.`,
      `Say yes to one small, low-risk opportunity to practice ${giftName.toLowerCase()}: ${profile.volunteerExpressions[0].toLowerCase()}.`,
      'Ask three people who know you well whether they have noticed this pattern in you, and write down what they say without editing it.',
      `Journal weekly using the reflection questions below to track where you notice ${giftName.toLowerCase()} showing up in ordinary life.`,
    ],
    ninetyDay: [
      `Take on one slightly larger, time-bound opportunity to test ${giftName.toLowerCase()}: ${profile.leadershipOpportunities[1].toLowerCase()}.`,
      `Have an honest conversation with a mentor about what you're noticing and testing.`,
      `Finish "${resources.books[0]}" and start "${resources.books[1]}", capturing one practical change to make from each.`,
      'Ask the same three people from the 30-day plan whether they have noticed growth or new evidence since you last asked.',
      'Review your journal from the last 90 days and summarize what the evidence actually shows, separate from what you hoped it would show.',
    ],
    books: resources.books,
    courses: resources.courses,
    mentors: resources.mentors,
    servingOpportunities: profile.volunteerExpressions,
    reflectionQuestions: [
      `When in the last month did I feel most energized doing something related to ${giftName.toLowerCase()}?`,
      'What did I learn about myself the last time this pattern showed up?',
      'Who confirmed this pattern in me recently, and what exactly did they say?',
      'What is one piece of evidence - not a feeling - that supports or challenges this hypothesis?',
    ],
    prayerFocus: [
      `Ask God for clarity, not certainty, about how ${giftName.toLowerCase()} might be meant to serve others.`,
      'Pray for humility to receive feedback that challenges this hypothesis as readily as feedback that confirms it.',
      'Pray for an open door to test this hypothesis in a real, low-risk way this season.',
    ],
    skillBuildingPlan: profile.leadershipOpportunities,
    evidenceCollectionPlan: [
      'Keep a running log of specific moments (not vague impressions) connected to this gift.',
      'Ask for feedback after any experience where you practiced this gift, while it is still fresh.',
      'Track concrete outcomes - not just how the experience felt - so Practical Evidence keeps growing.',
    ],
    accountabilityRecommendations: [
      'Identify one person who will ask you monthly what evidence you have gathered.',
      'Share this report with a mentor, pastor, or coach and ask them to challenge or confirm the hypothesis.',
      'Set a specific date to revisit this assessment and see how the evidence has changed.',
    ],
  };
}
