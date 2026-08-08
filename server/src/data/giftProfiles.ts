import { GiftKey } from './questionBank';

export interface EvidenceLevelNarrative {
  title: string;
  narrative: string;
  exemplars: string[];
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

export interface GiftProfileContent {
  evidenceLevelNarratives: {
    WEAK: EvidenceLevelNarrative;
    EMERGING: EvidenceLevelNarrative;
    STRONG: EvidenceLevelNarrative;
    EXCEPTIONAL: EvidenceLevelNarrative;
  };
  shadowStrengths: ShadowStrengths;
  ministryExpressions: string[];
  professionalExpressions: string[];
  volunteerExpressions: string[];
  leadershipOpportunities: string[];
}

// Shown once beneath every set of exemplars in the report and UI, rather
// than repeated on every entry.
export const EXEMPLAR_DISCLAIMER =
  'These examples are illustrative only and do not imply similarity in scale, character, or historical impact.';

export const GIFT_PROFILES: Record<GiftKey, GiftProfileContent> = {
  leadership: {
    evidenceLevelNarratives: {
      WEAK: {
        title: 'Leadership - Weak Evidence',
        narrative:
          'Your responses show only occasional signs of taking initiative or guiding a group. This does not mean leadership is absent from your life - it may simply be an area you have not had much opportunity to develop or notice yet.',
        exemplars: [],
      },
      EMERGING: {
        title: 'Leadership - Emerging Evidence',
        narrative:
          'Your responses suggest that you naturally take initiative, influence people, and help groups move forward. Many people who later become effective leaders first notice these patterns long before they hold formal leadership positions.',
        exemplars: ['Nelson Mandela', 'Kwame Nkrumah', 'Martin Luther King Jr.', 'Bill Clinton'],
      },
      STRONG: {
        title: 'Leadership - Strong Evidence',
        narrative:
          'Your responses show a consistent, repeated pattern of taking responsibility for groups, casting direction, and helping people move toward a shared goal - across multiple seasons of your life, confirmed by the people around you, and backed by real results.',
        exemplars: ['Winston Churchill', 'Golda Meir', 'Dwight D. Eisenhower', 'Indra Nooyi'],
      },
      EXCEPTIONAL: {
        title: 'Leadership - Exceptional Evidence',
        narrative:
          'Your responses show an unusually strong and deeply consistent pattern of leadership evidence across every domain measured - self-perception, personal history, the observations of others, and measurable results. This level of convergence is uncommon.',
        exemplars: ['Moses', 'Nehemiah', 'Abraham Lincoln', 'Eleanor Roosevelt'],
      },
    },
    shadowStrengths: {
      summary:
        'Every strength carries a shadow side when it is overused or left unchecked. Leadership tends to drift toward control when it is not paired with humility.',
      risks: [
        {
          name: 'Control',
          description:
            'Under pressure, this strength can turn into a need to control outcomes and people instead of empowering them.',
          developmentAdvice:
            'Practice delegating a whole task, not just a piece of it, and resist the urge to redo work simply because someone did it differently than you would.',
        },
        {
          name: 'Micromanagement',
          description:
            'You may find yourself checking in so often that people feel supervised rather than trusted.',
          developmentAdvice:
            'Set clear expectations up front, agree on a single check-in point, and then let people work without interruption until that point arrives.',
        },
        {
          name: 'Pride',
          description:
            'Being relied on for direction can quietly turn into believing your judgment should always win.',
          developmentAdvice:
            "Regularly invite someone to challenge your plan before you finalize it, and practice saying \"I was wrong\" out loud when it's true.",
        },
      ],
    },
    ministryExpressions: [
      'Leading a small group or Bible study',
      'Serving as a deacon, elder, or ministry team leader',
      'Coordinating a church outreach or missions team',
      'Leading a youth or young adult ministry',
    ],
    professionalExpressions: [
      'Team lead or people-manager roles',
      'Project or program management',
      'Operations or general management',
      'Nonprofit or organizational leadership',
    ],
    volunteerExpressions: [
      'Chairing a community board or committee',
      'Coordinating volunteers for a local nonprofit',
      'Captaining a community sports or service team',
      'Organizing a neighborhood or civic initiative',
    ],
    leadershipOpportunities: [
      'Ask to shadow a leader you respect for a season',
      'Volunteer to lead a short-term project with a clear end date',
      'Seek a mentor who can give you direct feedback on your leadership',
      'Take on a small leadership role before pursuing a larger one',
    ],
  },

  teaching: {
    evidenceLevelNarratives: {
      WEAK: {
        title: 'Teaching - Weak Evidence',
        narrative:
          "Your responses show only occasional signs of explaining ideas or helping others learn. This may simply be an area you haven't had much opportunity to practice yet.",
        exemplars: [],
      },
      EMERGING: {
        title: 'Teaching - Emerging Evidence',
        narrative:
          'Your responses suggest that you naturally notice when someone is confused and enjoy helping ideas make sense to them. Many people who later become effective teachers or trainers first notice these patterns long before they ever taught in a formal setting.',
        exemplars: ['Anne Sullivan', 'Jaime Escalante', 'Marva Collins', 'Richard Feynman'],
      },
      STRONG: {
        title: 'Teaching - Strong Evidence',
        narrative:
          "Your responses show a consistent, repeated pattern of helping people understand and apply new ideas - across multiple seasons of your life, confirmed by the people around you, and backed by real learning outcomes.",
        exemplars: ['Maria Montessori', 'Booker T. Washington', 'Fred Rogers', 'Katherine Johnson'],
      },
      EXCEPTIONAL: {
        title: 'Teaching - Exceptional Evidence',
        narrative:
          'Your responses show an unusually strong and deeply consistent pattern of teaching evidence across every domain measured. This level of convergence is uncommon.',
        exemplars: ['Confucius', 'Rabbi Hillel', 'Socrates', 'Mary McLeod Bethune'],
      },
    },
    shadowStrengths: {
      summary:
        'Every strength carries a shadow side when it is overused or left unchecked. Teaching tends to drift toward talking at people instead of walking with them.',
      risks: [
        {
          name: 'Talking instead of listening',
          description:
            "The instinct to explain can crowd out the space needed to actually hear the other person's question or need.",
          developmentAdvice:
            'Practice asking one question and waiting through the silence before you explain anything.',
        },
        {
          name: 'Perfectionism',
          description:
            "You may over-prepare or over-polish material instead of delivering it once it's simply good enough.",
          developmentAdvice:
            "Set a deadline for \"good enough\" and share material before it feels completely finished.",
        },
        {
          name: 'Intellectual pride',
          description:
            'Explaining things well can create a subtle sense of superiority over people who understand more slowly.',
          developmentAdvice:
            "Regularly put yourself in a learner's seat - take up a subject you know nothing about and pay attention to how it feels to be the one who doesn't understand yet.",
        },
      ],
    },
    ministryExpressions: [
      'Teaching a Sunday school class or Bible study',
      'Leading new member or discipleship classes',
      'Mentoring younger believers one-on-one',
      'Developing curriculum for a church ministry',
    ],
    professionalExpressions: [
      'Classroom teaching or corporate training',
      'Instructional design or curriculum development',
      'Coaching or employee onboarding',
      'Public speaking or workshop facilitation',
    ],
    volunteerExpressions: [
      'Tutoring students in your community',
      'Leading a skills workshop at a community center',
      'Mentoring through a formal mentoring program',
      'Training volunteers for a nonprofit',
    ],
    leadershipOpportunities: [
      'Offer to teach a single class or session before committing long-term',
      'Ask an experienced teacher if you can co-teach with them',
      'Gather feedback after every teaching opportunity and adjust',
      'Build a simple lesson plan template you can reuse and refine',
    ],
  },

  innovation: {
    evidenceLevelNarratives: {
      WEAK: {
        title: 'Innovation - Weak Evidence',
        narrative:
          "Your responses show only occasional signs of generating new ideas or trying new approaches. This may simply be an area you haven't had much room to experiment in yet.",
        exemplars: [],
      },
      EMERGING: {
        title: 'Innovation - Emerging Evidence',
        narrative:
          'Your responses suggest that you naturally notice better ways to do things and enjoy asking "what if" questions. Many people who later become known for innovation first noticed these patterns long before they built anything well known.',
        exemplars: ['Madam C.J. Walker', 'George Washington Carver', 'Steve Wozniak', 'Mary Kenner'],
      },
      STRONG: {
        title: 'Innovation - Strong Evidence',
        narrative:
          "Your responses show a consistent, repeated pattern of generating new approaches and turning ideas into something real - across multiple seasons of your life, confirmed by the people around you, and backed by things you've actually built or changed.",
        exemplars: ['Thomas Edison', 'Hedy Lamarr', 'Leonardo da Vinci', 'Katharine Burr Blodgett'],
      },
      EXCEPTIONAL: {
        title: 'Innovation - Exceptional Evidence',
        narrative:
          'Your responses show an unusually strong and deeply consistent pattern of innovation evidence across every domain measured. This level of convergence is uncommon.',
        exemplars: ['Johannes Gutenberg', 'Nikola Tesla', 'Ada Lovelace', 'Steve Jobs'],
      },
    },
    shadowStrengths: {
      summary:
        'Every strength carries a shadow side when it is overused or left unchecked. Innovation tends to drift toward instability when it is not paired with follow-through.',
      risks: [
        {
          name: 'Constant change',
          description:
            'The pull toward something new can create instability for people around you who need consistency.',
          developmentAdvice:
            'Before proposing a change, ask whether the current version has actually been given a fair chance to work.',
        },
        {
          name: 'Starting without finishing',
          description:
            'Excitement about new ideas can leave a trail of unfinished projects behind you.',
          developmentAdvice:
            'Adopt a rule: no new project starts until the current one reaches a clear stopping point or is intentionally closed out.',
        },
      ],
    },
    ministryExpressions: [
      'Reimagining outreach or event formats for your church',
      'Prototyping new small-group or discipleship models',
      'Serving on a creative or worship innovation team',
      'Piloting a new ministry idea on a small scale first',
    ],
    professionalExpressions: [
      'Product development or design roles',
      'Research and development or innovation teams',
      'Entrepreneurship or startup roles',
      'Process improvement or change management',
    ],
    volunteerExpressions: [
      'Proposing a new program for a nonprofit you serve',
      'Redesigning an inefficient community process',
      'Piloting a new event format for a local organization',
      'Joining an innovation or ideas committee',
    ],
    leadershipOpportunities: [
      'Pitch one new idea formally and see it through to a small pilot',
      'Partner with someone strong in follow-through to help finish what you start',
      'Join or start an ideas group that meets on a regular cadence',
      'Keep an idea journal and revisit it monthly to spot real patterns',
    ],
  },

  analysis: {
    evidenceLevelNarratives: {
      WEAK: {
        title: 'Analysis - Weak Evidence',
        narrative:
          "Your responses show only occasional signs of digging into details or checking information carefully. This may simply be an area you haven't had much need to develop yet.",
        exemplars: [],
      },
      EMERGING: {
        title: 'Analysis - Emerging Evidence',
        narrative:
          'Your responses suggest that you naturally notice patterns and ask careful questions before accepting an answer. Many people who later become known for strong analytical thinking first noticed these patterns long before it became part of their job.',
        exemplars: ['Rosalind Franklin', 'Rachel Carson', 'Barbara McClintock', 'Daniel Kahneman'],
      },
      STRONG: {
        title: 'Analysis - Strong Evidence',
        narrative:
          "Your responses show a consistent, repeated pattern of examining information carefully, spotting errors, and reaching well-supported conclusions - across multiple seasons of your life, confirmed by the people around you, and backed by real outcomes.",
        exemplars: ['Florence Nightingale', 'Isaac Newton', 'Katherine Johnson', 'John Nash'],
      },
      EXCEPTIONAL: {
        title: 'Analysis - Exceptional Evidence',
        narrative:
          'Your responses show an unusually strong and deeply consistent pattern of analytical evidence across every domain measured. This level of convergence is uncommon.',
        exemplars: ['Marie Curie', 'Alan Turing', 'Ada Lovelace', 'Claude Shannon'],
      },
    },
    shadowStrengths: {
      summary:
        'Every strength carries a shadow side when it is overused or left unchecked. Analysis tends to drift toward paralysis when it is not paired with a decision deadline.',
      risks: [
        {
          name: 'Overthinking',
          description:
            'Careful thinking can tip into replaying a decision so many times that it stops being useful.',
          developmentAdvice:
            'Set a firm decision deadline in advance and commit to deciding when it arrives, even with unanswered questions remaining.',
        },
        {
          name: 'Analysis paralysis',
          description:
            "Wanting complete information before acting can mean a decision never actually gets made.",
          developmentAdvice:
            "Practice making smaller, lower-stakes decisions with only about 80% of the information you'd normally want, and notice that most of them turn out fine.",
        },
        {
          name: 'Fear of action',
          description:
            'Awareness of every risk and flaw in a plan can quietly turn into reluctance to ever move forward.',
          developmentAdvice:
            'Pair yourself with an action-oriented partner who can help translate your analysis into a next step, and set a specific date to act.',
        },
      ],
    },
    ministryExpressions: [
      'Serving on a church finance or governance committee',
      'Evaluating ministry effectiveness and outcomes',
      'Researching and preparing teaching material for others',
      'Auditing or reviewing church processes and systems',
    ],
    professionalExpressions: [
      'Data analysis or business intelligence roles',
      'Quality assurance or process auditing',
      'Research or program evaluation roles',
      'Financial analysis or accounting',
    ],
    volunteerExpressions: [
      "Reviewing a nonprofit's budget or reports",
      'Researching a cause before a group commits resources to it',
      'Evaluating outcomes for a community program',
      'Serving on an audit or oversight committee',
    ],
    leadershipOpportunities: [
      "Volunteer to review or evaluate a plan before it's finalized",
      'Practice presenting your analysis with a clear recommendation, not just data',
      "Set boundaries on how long you'll research before deciding",
      'Partner with an action-oriented person to help you move from analysis to decision',
    ],
  },
};
