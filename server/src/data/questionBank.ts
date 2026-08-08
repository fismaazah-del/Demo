/**
 * Discovery One master question bank.
 *
 * 50 validated items per gift (200 total), each tagged with exactly one of
 * the four permanently-frozen evidence domains (Self, Historical, External,
 * Practical). Reverse-scored items are marked `reverse: true` - during
 * scoring their raw 1-5 response is inverted (6 - value) before averaging.
 *
 * Every item measures a single construct, avoids theological jargon, and is
 * written at roughly an 8th-grade reading level so it gathers evidence
 * rather than inviting an aspirational answer.
 */

export type EvidenceDomainKey = 'SELF' | 'HISTORICAL' | 'EXTERNAL' | 'PRACTICAL';

export type GiftKey = 'leadership' | 'teaching' | 'innovation' | 'analysis';

export interface QuestionSeed {
  text: string;
  domain: EvidenceDomainKey;
  reverse?: boolean;
}

export const GIFT_DEFINITIONS: Record<
  GiftKey,
  { name: string; description: string; sortOrder: number }
> = {
  leadership: {
    name: 'Leadership',
    description:
      'A recurring capacity to take responsibility for a group, cast direction, and move people toward a shared goal.',
    sortOrder: 1,
  },
  teaching: {
    name: 'Teaching',
    description:
      'A recurring capacity to break down ideas and help other people understand and apply them.',
    sortOrder: 2,
  },
  innovation: {
    name: 'Innovation',
    description:
      'A recurring capacity to generate new ideas, approaches, or solutions rather than repeat the existing ones.',
    sortOrder: 3,
  },
  analysis: {
    name: 'Analysis',
    description:
      'A recurring capacity to examine information carefully, find patterns or errors, and reach well-supported conclusions.',
    sortOrder: 4,
  },
};

const leadership: QuestionSeed[] = [
  // Self Evidence (13)
  { text: "I feel energized when I'm given responsibility for a group's outcome.", domain: 'SELF' },
  { text: 'I naturally start thinking about a plan when a group lacks direction.', domain: 'SELF' },
  { text: "I feel confident stepping in when no one else is willing to take charge.", domain: 'SELF' },
  { text: 'I find it easy to picture how a team could reach a goal.', domain: 'SELF' },
  { text: 'I enjoy being the person others look to for a final decision.', domain: 'SELF' },
  { text: 'I feel restless when I see a group drifting without direction.', domain: 'SELF' },
  { text: 'I would rather organize people around a task than work alone on it.', domain: 'SELF' },
  { text: "Taking responsibility for a group's success feels natural to me, not like a burden.", domain: 'SELF' },
  { text: 'I prefer to let someone else make the call, even when I have a clear opinion.', domain: 'SELF', reverse: true },
  { text: 'I find it easy to motivate people who feel discouraged.', domain: 'SELF' },
  { text: "I feel uncomfortable when I'm expected to speak for a group.", domain: 'SELF', reverse: true },
  { text: 'I learn how to guide a team faster than most of my peers seem to.', domain: 'SELF' },
  { text: 'I feel a pull to step up when a project has no clear leader.', domain: 'SELF' },
  // Historical Evidence (13)
  { text: 'Growing up, I was often the one who organized games or group activities.', domain: 'HISTORICAL' },
  { text: 'As a teenager, adults or coaches regularly asked me to help lead a group.', domain: 'HISTORICAL' },
  { text: "I have repeatedly ended up in charge of projects, even when I didn't apply for the role.", domain: 'HISTORICAL' },
  { text: 'Across different jobs or volunteer roles, I keep getting asked to supervise others.', domain: 'HISTORICAL' },
  { text: 'In school, I was rarely chosen to lead group projects.', domain: 'HISTORICAL', reverse: true },
  { text: 'My childhood friends often followed my lead when we played or worked on something together.', domain: 'HISTORICAL' },
  { text: 'I have a history of being elected or appointed to positions of responsibility.', domain: 'HISTORICAL' },
  { text: 'Looking back over my life, taking charge of groups is a pattern, not a one-time event.', domain: 'HISTORICAL' },
  { text: 'In most seasons of my life, I have avoided roles that required leading others.', domain: 'HISTORICAL', reverse: true },
  { text: 'I have led a team, class, committee, or ministry more than once in my life.', domain: 'HISTORICAL' },
  { text: 'Even in unfamiliar settings, I have ended up guiding the group before long.', domain: 'HISTORICAL' },
  { text: 'My work or volunteer history includes several roles with "lead," "captain," or "coordinator" in the title.', domain: 'HISTORICAL' },
  { text: 'From childhood through adulthood, people have handed me responsibility for group outcomes.', domain: 'HISTORICAL' },
  // External Evidence (12)
  { text: 'People who know me well often describe me as a natural leader.', domain: 'EXTERNAL' },
  { text: 'Coworkers or classmates have told me I make it easier for the group to move forward.', domain: 'EXTERNAL' },
  { text: 'A teacher, coach, or pastor has specifically told me I have leadership ability.', domain: 'EXTERNAL' },
  { text: 'My manager or supervisor has given me added responsibility because of how I influence others.', domain: 'EXTERNAL' },
  { text: 'Friends and family rarely ask for my opinion when a group needs direction.', domain: 'EXTERNAL', reverse: true },
  { text: 'I have received an award or recognition tied to leading a team or organization.', domain: 'EXTERNAL' },
  { text: 'People often nominate me for leadership roles without my asking.', domain: 'EXTERNAL' },
  { text: "Others have told me they feel more confident when I'm leading a project.", domain: 'EXTERNAL' },
  { text: 'When conflicts arise in a group, people often look to me to help resolve them.', domain: 'EXTERNAL' },
  { text: 'Mentors in my life have pointed out my ability to influence and guide others.', domain: 'EXTERNAL' },
  { text: "People rarely come to me for direction, even when I'm part of the group.", domain: 'EXTERNAL', reverse: true },
  { text: 'My reputation among people who know me includes being dependable in charge of others.', domain: 'EXTERNAL' },
  // Practical Evidence (12)
  { text: 'I have successfully guided a team through a difficult project to completion.', domain: 'PRACTICAL' },
  { text: 'Groups I have led have produced measurably better results than before I was involved.', domain: 'PRACTICAL' },
  { text: 'I have helped resolve serious conflict within a team or organization.', domain: 'PRACTICAL' },
  { text: 'Under my leadership, people have grown in their own skills and confidence.', domain: 'PRACTICAL' },
  { text: 'I have started an initiative, ministry, or project that others joined and helped grow.', domain: 'PRACTICAL' },
  { text: "Teams I've led have hit goals or deadlines that seemed unlikely at the start.", domain: 'PRACTICAL' },
  { text: 'My leadership has directly helped an organization improve how it operates.', domain: 'PRACTICAL' },
  { text: 'Projects I have led often stall or fail to reach their goal.', domain: 'PRACTICAL', reverse: true },
  { text: 'People I have led have gone on to take on leadership roles themselves.', domain: 'PRACTICAL' },
  { text: 'I can point to specific outcomes that happened because I stepped up to lead.', domain: 'PRACTICAL' },
  { text: "Organizations or teams I've been part of have measurably benefited from my leadership.", domain: 'PRACTICAL' },
  { text: 'I have turned around a struggling group or project by taking charge of it.', domain: 'PRACTICAL' },
];

const teaching: QuestionSeed[] = [
  // Self Evidence (13)
  { text: 'I enjoy breaking down a complicated idea until it makes sense to someone else.', domain: 'SELF' },
  { text: 'Explaining something clearly gives me a real sense of satisfaction.', domain: 'SELF' },
  { text: 'I naturally look for the best way to help someone understand a new concept.', domain: 'SELF' },
  { text: 'I feel energized after helping someone finally "get" something they were confused about.', domain: 'SELF' },
  { text: 'I often think about how I would explain something differently than it was explained to me.', domain: 'SELF' },
  { text: 'I would rather explain a topic to someone than just tell them the answer.', domain: 'SELF' },
  { text: "I find it easy to notice when someone doesn't understand, even if they don't say so.", domain: 'SELF' },
  { text: 'I feel impatient when I have to explain the same thing to different people.', domain: 'SELF', reverse: true },
  { text: 'I enjoy creating examples or illustrations that make an idea click for someone.', domain: 'SELF' },
  { text: 'I prefer to figure things out privately rather than walk someone else through them.', domain: 'SELF', reverse: true },
  { text: 'I pick up new teaching or explaining techniques faster than most people I know.', domain: 'SELF' },
  { text: 'I feel confident adjusting my explanation on the spot when someone looks confused.', domain: 'SELF' },
  { text: 'I like preparing material in advance so I can present it clearly.', domain: 'SELF' },
  // Historical Evidence (13)
  { text: 'Growing up, other kids often asked me to help them with homework or explain school topics.', domain: 'HISTORICAL' },
  { text: 'As a teenager, I was regularly asked to tutor, coach, or explain things to peers.', domain: 'HISTORICAL' },
  { text: 'Across different seasons of life, people have asked me to teach or train them.', domain: 'HISTORICAL' },
  { text: 'I have a history of creating study guides, manuals, or notes that others ended up using.', domain: 'HISTORICAL' },
  { text: 'In school, I rarely volunteered to explain answers to classmates.', domain: 'HISTORICAL', reverse: true },
  { text: 'My work or volunteer history includes multiple roles that involved training others.', domain: 'HISTORICAL' },
  { text: 'I have repeatedly been asked to lead a class, workshop, or small group.', domain: 'HISTORICAL' },
  { text: "Looking back, I've often ended up in the role of explaining things to a group.", domain: 'HISTORICAL' },
  { text: "Even outside formal teaching roles, I've been the one people ask to explain things.", domain: 'HISTORICAL' },
  { text: 'My history includes creating a lesson, curriculum, or training material more than once.', domain: 'HISTORICAL' },
  { text: 'I have avoided situations that required me to teach or present to others.', domain: 'HISTORICAL', reverse: true },
  { text: 'Friends from different periods of my life have asked me to help them learn something new.', domain: 'HISTORICAL' },
  { text: "From childhood through adulthood, I keep ending up in some kind of teaching role.", domain: 'HISTORICAL' },
  // External Evidence (12)
  { text: 'People often tell me I explain things more clearly than most.', domain: 'EXTERNAL' },
  { text: 'A teacher, professor, or mentor has told me I have a gift for explaining things.', domain: 'EXTERNAL' },
  { text: 'Coworkers or classmates come to me first when they need something explained.', domain: 'EXTERNAL' },
  { text: 'I have been told that I make hard topics feel simple.', domain: 'EXTERNAL' },
  { text: 'Others rarely comment on how well I explain things.', domain: 'EXTERNAL', reverse: true },
  { text: 'I have received recognition or praise specifically for teaching or training others.', domain: 'EXTERNAL' },
  { text: 'Students, trainees, or mentees have told me my explanations helped them succeed.', domain: 'EXTERNAL' },
  { text: 'My manager or leader has asked me to train new people because of my teaching ability.', domain: 'EXTERNAL' },
  { text: 'People say they remember what I taught them long after the conversation.', domain: 'EXTERNAL' },
  { text: 'Friends and family often ask me to help them understand something instead of looking it up.', domain: 'EXTERNAL' },
  { text: 'People have told me I have a lot of patience when explaining something difficult.', domain: 'EXTERNAL' },
  { text: 'Others rarely trust my explanations over other sources.', domain: 'EXTERNAL', reverse: true },
  // Practical Evidence (12)
  { text: "I have helped someone go from confused to confident on a topic I taught them.", domain: 'PRACTICAL' },
  { text: "People I've taught have gone on to teach or explain that same material to others.", domain: 'PRACTICAL' },
  { text: 'I have created a class, training, or resource that measurably helped people learn.', domain: 'PRACTICAL' },
  { text: "Test scores, performance, or skill levels have improved in people I've coached or tutored.", domain: 'PRACTICAL' },
  { text: 'I have simplified a complex process at work or church that helped a whole team.', domain: 'PRACTICAL' },
  { text: "I can point to specific people whose understanding changed because I taught them.", domain: 'PRACTICAL' },
  { text: "Groups I've taught often ask me to teach them again.", domain: 'PRACTICAL' },
  { text: 'My explanations frequently leave people more confused than before.', domain: 'PRACTICAL', reverse: true },
  { text: 'I have written or built a resource (guide, curriculum, tutorial) that others still use.', domain: 'PRACTICAL' },
  { text: "People I've trained have successfully applied what I taught without my help.", domain: 'PRACTICAL' },
  { text: 'I have helped an organization or ministry improve by training its people.', domain: 'PRACTICAL' },
  { text: 'I have taken someone from beginner to capable in a skill I taught them.', domain: 'PRACTICAL' },
];

const innovation: QuestionSeed[] = [
  // Self Evidence (13)
  { text: "I enjoy imagining new ways to do something instead of following the usual method.", domain: 'SELF' },
  { text: "I feel most alive when I'm creating something that didn't exist before.", domain: 'SELF' },
  { text: 'I naturally notice better ways to do everyday tasks.', domain: 'SELF' },
  { text: 'I get excited by "what if" questions more than most people I know.', domain: 'SELF' },
  { text: 'I find it easy to come up with several different solutions to one problem.', domain: 'SELF' },
  { text: 'I feel restless doing the same task the exact same way every time.', domain: 'SELF' },
  { text: 'I would rather build something new than maintain something that already works.', domain: 'SELF' },
  { text: 'I prefer sticking with proven methods rather than trying something new.', domain: 'SELF', reverse: true },
  { text: 'I enjoy combining ideas from different areas to make something new.', domain: 'SELF' },
  { text: 'I feel uncomfortable when I\'m told there is only one "right" way to do something.', domain: 'SELF' },
  { text: 'I pick up new tools or approaches faster than most people around me.', domain: 'SELF' },
  { text: "I often sketch, draft, or prototype ideas just because I'm curious what would happen.", domain: 'SELF' },
  { text: 'I find it hard to think of new approaches to old problems.', domain: 'SELF', reverse: true },
  // Historical Evidence (13)
  { text: 'Growing up, I was known for inventing games, gadgets, or new ways of doing things.', domain: 'HISTORICAL' },
  { text: 'As a teenager, I regularly changed or improved on the instructions I was given.', domain: 'HISTORICAL' },
  { text: "Across different jobs or seasons of life, I've been the one suggesting a better way.", domain: 'HISTORICAL' },
  { text: "I have a history of starting projects, clubs, or ideas that didn't exist before I started them.", domain: 'HISTORICAL' },
  { text: 'In school, I preferred following the assignment exactly as given over adding my own twist.', domain: 'HISTORICAL', reverse: true },
  { text: 'My work or volunteer history includes multiple times I introduced a new process or tool.', domain: 'HISTORICAL' },
  { text: 'Looking back, I\'ve repeatedly been the person who says "what if we tried this instead."', domain: 'HISTORICAL' },
  { text: 'I have a track record of building things - programs, systems, events - from scratch.', domain: 'HISTORICAL' },
  { text: 'Even as a child, I liked taking things apart to see how they worked or could be improved.', domain: 'HISTORICAL' },
  { text: 'My history shows a pattern of getting bored with routine and creating variety.', domain: 'HISTORICAL' },
  { text: 'I have avoided proposing new ideas throughout most of my life.', domain: 'HISTORICAL', reverse: true },
  { text: "From childhood through adulthood, I keep coming up with new ways to solve old problems.", domain: 'HISTORICAL' },
  { text: 'I have repeatedly redesigned or reorganized things - my room, a system, an event - to work better.', domain: 'HISTORICAL' },
  // External Evidence (12)
  { text: 'People often describe me as the "idea person" in a group.', domain: 'EXTERNAL' },
  { text: 'Coworkers or classmates come to me when they need a fresh approach to a problem.', domain: 'EXTERNAL' },
  { text: 'A teacher, mentor, or manager has told me I think outside the box.', domain: 'EXTERNAL' },
  { text: 'Others have told me my ideas surprised them in a good way.', domain: 'EXTERNAL' },
  { text: 'People rarely ask for my input when they need a new idea.', domain: 'EXTERNAL', reverse: true },
  { text: 'I have received recognition or credit for an original idea or invention.', domain: 'EXTERNAL' },
  { text: 'Friends and family often say I see possibilities that other people miss.', domain: 'EXTERNAL' },
  { text: 'My manager or leader has specifically asked me to help innovate or improve a process.', domain: 'EXTERNAL' },
  { text: 'People have told me I make old problems feel solvable in new ways.', domain: 'EXTERNAL' },
  { text: 'Others describe me as someone who is not afraid to try something different.', domain: 'EXTERNAL' },
  { text: 'People rarely associate me with creativity or new ideas.', domain: 'EXTERNAL', reverse: true },
  { text: 'Mentors in my life have pointed out my ability to see new possibilities.', domain: 'EXTERNAL' },
  // Practical Evidence (12)
  { text: 'I have created a new process, product, or program that others adopted.', domain: 'PRACTICAL' },
  { text: 'An idea I came up with has measurably improved how a team or group operates.', domain: 'PRACTICAL' },
  { text: 'I have solved a stubborn problem by trying an approach no one else had tried.', domain: 'PRACTICAL' },
  { text: 'Something I built or designed is still being used today.', domain: 'PRACTICAL' },
  { text: 'I have introduced a new tool, method, or system that saved time or resources.', domain: 'PRACTICAL' },
  { text: 'I can point to a specific innovation that changed how a group did something.', domain: 'PRACTICAL' },
  { text: 'My ideas often end up staying only ideas, never becoming reality.', domain: 'PRACTICAL', reverse: true },
  { text: 'I have started something (a group, event, product, ministry) that grew beyond just me.', domain: 'PRACTICAL' },
  { text: 'I have improved an existing product, process, or event in a way others noticed.', domain: 'PRACTICAL' },
  { text: 'People have adopted a system or approach that I originally proposed.', domain: 'PRACTICAL' },
  { text: 'I have turned a rough idea into something usable that solved a real problem.', domain: 'PRACTICAL' },
  { text: "Organizations I've been part of have benefited from an idea I introduced.", domain: 'PRACTICAL' },
];

const analysis: QuestionSeed[] = [
  // Self Evidence (13)
  { text: 'I enjoy digging into details until I really understand how something works.', domain: 'SELF' },
  { text: "I feel most confident when I've had time to study a problem carefully.", domain: 'SELF' },
  { text: 'I naturally look for patterns or inconsistencies in information.', domain: 'SELF' },
  { text: "I feel uneasy making a decision until I've gathered enough facts.", domain: 'SELF' },
  { text: 'I find it satisfying to organize messy information into something clear.', domain: 'SELF' },
  { text: 'I would rather research a topic deeply than skim the surface of many topics.', domain: 'SELF' },
  { text: 'I enjoy comparing options carefully before choosing one.', domain: 'SELF' },
  { text: "I feel bored when a task doesn't require careful thinking.", domain: 'SELF' },
  { text: 'I prefer to trust my gut instead of checking the facts first.', domain: 'SELF', reverse: true },
  { text: 'I find it easy to spot errors or weak points in an argument or plan.', domain: 'SELF' },
  { text: 'I pick up on logical inconsistencies faster than most people I know.', domain: 'SELF' },
  { text: 'I feel more comfortable with a decision after testing it against the evidence.', domain: 'SELF' },
  { text: 'I rarely double-check details before moving forward with something.', domain: 'SELF', reverse: true },
  // Historical Evidence (13)
  { text: 'Growing up, I was known for asking a lot of "why" and "how" questions.', domain: 'HISTORICAL' },
  { text: 'As a teenager, I was often the one who double-checked plans before the group moved forward.', domain: 'HISTORICAL' },
  { text: 'Across different jobs or seasons of life, people have relied on me to check the details.', domain: 'HISTORICAL' },
  { text: 'I have a history of noticing mistakes that other people missed.', domain: 'HISTORICAL' },
  { text: 'In school, I preferred quick guesses over careful checking of my work.', domain: 'HISTORICAL', reverse: true },
  { text: 'My work or volunteer history includes multiple roles that involved research or review.', domain: 'HISTORICAL' },
  { text: 'Looking back, I\'ve repeatedly been the person who says "let\'s check that before we decide."', domain: 'HISTORICAL' },
  { text: 'I have a track record of untangling confusing or disorganized information for a group.', domain: 'HISTORICAL' },
  { text: 'Even as a child, I liked figuring out how things worked by studying them closely.', domain: 'HISTORICAL' },
  { text: 'My history shows a pattern of catching problems before they became bigger issues.', domain: 'HISTORICAL' },
  { text: 'I have avoided tasks that required careful analysis throughout most of my life.', domain: 'HISTORICAL', reverse: true },
  { text: 'From childhood through adulthood, I keep ending up as the one who checks the facts.', domain: 'HISTORICAL' },
  { text: 'I have repeatedly been asked to review, audit, or evaluate something before it moved forward.', domain: 'HISTORICAL' },
  // External Evidence (12)
  { text: 'People often describe me as detail-oriented or thorough.', domain: 'EXTERNAL' },
  { text: 'Coworkers or classmates come to me when they need something double-checked.', domain: 'EXTERNAL' },
  { text: 'A teacher, mentor, or manager has told me I have strong analytical skills.', domain: 'EXTERNAL' },
  { text: 'Others have told me I catch things that they missed.', domain: 'EXTERNAL' },
  { text: 'People rarely trust my judgment when it comes to details or accuracy.', domain: 'EXTERNAL', reverse: true },
  { text: 'I have received recognition for finding an error or solving a data-related problem.', domain: 'EXTERNAL' },
  { text: 'Friends and family often ask me to help them think through a decision carefully.', domain: 'EXTERNAL' },
  { text: 'My manager or leader has asked me to review or evaluate work because of my attention to detail.', domain: 'EXTERNAL' },
  { text: 'People have told me my conclusions are usually well-supported by facts.', domain: 'EXTERNAL' },
  { text: 'Others describe me as someone who thinks things through before acting.', domain: 'EXTERNAL' },
  { text: 'People rarely come to me for careful analysis of a problem.', domain: 'EXTERNAL', reverse: true },
  { text: 'Mentors in my life have pointed out my ability to think critically and clearly.', domain: 'EXTERNAL' },
  // Practical Evidence (12)
  { text: 'I have caught an error that saved time, money, or trouble for a group.', domain: 'PRACTICAL' },
  { text: 'I have used data or careful research to help a team make a better decision.', domain: 'PRACTICAL' },
  { text: 'I have solved a problem by carefully tracing it back to its actual cause.', domain: 'PRACTICAL' },
  { text: 'A report, analysis, or evaluation I created has directly influenced a decision.', domain: 'PRACTICAL' },
  { text: 'I have improved the accuracy of a process by checking it more carefully.', domain: 'PRACTICAL' },
  { text: 'I can point to a specific mistake I found before it caused bigger problems.', domain: 'PRACTICAL' },
  { text: 'My careful thinking has helped an organization avoid a costly error.', domain: 'PRACTICAL' },
  { text: 'I often reach a conclusion, only to realize later that I overlooked something obvious.', domain: 'PRACTICAL', reverse: true },
  { text: 'I have organized confusing information into something a team could actually use.', domain: 'PRACTICAL' },
  { text: 'People have relied on my analysis to move forward with confidence.', domain: 'PRACTICAL' },
  { text: 'I have built or maintained a system (spreadsheet, process, report) that improved accuracy for a group.', domain: 'PRACTICAL' },
  { text: "My attention to detail has directly prevented a problem from happening.", domain: 'PRACTICAL' },
];

export const QUESTION_BANK: Record<GiftKey, QuestionSeed[]> = {
  leadership,
  teaching,
  innovation,
  analysis,
};
