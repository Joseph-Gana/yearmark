import {
  countFilledReflectionFields,
  GenerateYearmarkRequest,
  GenerateYearmarkResponse,
  RecapSectionContent,
  ReflectionInput,
  YearmarkRecap,
} from '../types/yearmark';

const API_MODE = (import.meta.env.VITE_YEARMARK_API_MODE as string | undefined) ?? 'netlify';
const NETLIFY_FUNCTION_URL =
  (import.meta.env.VITE_YEARMARK_FUNCTION_URL as string | undefined) ??
  '/.netlify/functions/generate-yearmark';

function cleanText(input: string): string {
  return input
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function splitSentences(text: string): string[] {
  const cleaned = cleanText(text);
  if (!cleaned) return [];
  const rawParts = cleaned
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return rawParts.length > 0 ? rawParts : [cleaned];
}

function ensurePunctuation(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function lowercaseLead(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  if (/^I(\b|['’])/.test(trimmed) || /^[A-Z]{2,}/.test(trimmed)) {
    return trimmed;
  }
  return trimmed.charAt(0).toLowerCase() + trimmed.slice(1);
}

function toSecondPersonFragment(raw: string): string {
  const trimmed = cleanText(raw).replace(/[.!?]+$/, '');
  if (!trimmed) return '';

  return trimmed
    .replace(/\bI am\b/g, 'you are')
    .replace(/\bI'm\b/g, "you're")
    .replace(/\bI was\b/g, 'you were')
    .replace(/\bI've\b/g, "you've")
    .replace(/\bI have\b/g, 'you have')
    .replace(/\bI'd\b/g, "you'd")
    .replace(/\bI'll\b/g, "you'll")
    .replace(/\bI\b/g, 'you')
    .replace(/\bMy\b/g, 'Your')
    .replace(/\bmy\b/g, 'your')
    .replace(/\bmyself\b/g, 'yourself')
    .replace(/\bme\b/g, 'you');
}

function extractFirstClause(raw: string, maxLength = 135): string {
  const sentences = splitSentences(raw);
  const first = sentences[0] ?? cleanText(raw);
  if (first.length <= maxLength) {
    return first.replace(/[.!?]+$/, '');
  }
  const clipped = first.slice(0, maxLength);
  const lastSpace = clipped.lastIndexOf(' ');
  return `${clipped.slice(0, lastSpace > 40 ? lastSpace : maxLength).trim()}…`;
}

function buildOneSentenceSummary(input: ReflectionInput): string {
  const year = input.year;
  const hasAchievement = cleanText(input.biggestAchievement).length > 0;
  const hasMoments = cleanText(input.memorableMoments).length > 0;
  const hasChallenge = cleanText(input.biggestChallenge).length > 0;
  const hasLessons = cleanText(input.lessonsLearned).length > 0;
  const hasGratitude = cleanText(input.gratitude).length > 0;
  const hasAhead = cleanText(input.lookingAhead).length > 0;

  if (hasAchievement && hasChallenge && hasLessons) {
    return `${year} was a year of earned momentum—marked by meaningful accomplishments, honest resilience through difficulty, and lasting clarity about what matters most.`;
  }
  if (hasAchievement && hasGratitude) {
    return `${year} stood out as a year where quiet effort bore real fruit, grounded by deep appreciation for the people and moments that carried you forward.`;
  }
  if (hasChallenge && hasLessons) {
    return `${year} asked a great deal of you, and in meeting its hardest stretches with patience, you emerged with steadier perspective and hard-won wisdom.`;
  }
  if (hasMoments && hasGratitude) {
    return `${year} was defined by the richness of its lived moments—experiences worth holding close and gratitude that gave the months their warmth.`;
  }
  if (hasAchievement && hasAhead) {
    return `${year} proved what steady commitment can build, leaving you with proud milestones behind you and clear intentions for the chapter ahead.`;
  }
  if (hasAchievement) {
    return `${year} left a clear mark through the milestones you worked for and the pride you earned along the way.`;
  }
  if (hasMoments) {
    return `${year} was shaped by the moments you chose to notice—vivid chapters that gave the calendar real texture and meaning.`;
  }
  if (hasChallenge) {
    return `${year} tested your steadiness and revealed the quiet strength it takes to keep moving through difficult terrain.`;
  }
  if (hasLessons) {
    return `${year} was a season of attentive learning—a year whose lessons will continue shaping how you move through what comes next.`;
  }
  if (hasGratitude) {
    return `${year} was anchored by gratitude—a year made fuller by the people, places, and everyday gifts you paused to recognize.`;
  }
  if (hasAhead) {
    return `${year} served as a turning point of intention, clearing space for the hopes and commitments you are carrying into ${year + 1}.`;
  }
  return `${year} left its own quiet mark—a chapter paused, witnessed, and set down with intention.`;
}

function buildProudestMoments(raw: string, year: number): RecapSectionContent | undefined {
  const cleaned = cleanText(raw);
  if (!cleaned) return undefined;

  const sentences = splitSentences(cleaned);
  const convertedPrimary = ensurePunctuation(toSecondPersonFragment(sentences[0]));
  const remaining = sentences.slice(1).map((s) => ensurePunctuation(toSecondPersonFragment(s)));

  const paragraphs: string[] = [
    `When you look back on ${year}, one accomplishment rises unmistakably above the ordinary rhythm of the months. In your own reflection, you pointed to this milestone: ${lowercaseLead(convertedPrimary)}`,
  ];

  if (remaining.length > 0) {
    paragraphs.push(
      `${remaining.join(' ')} Achievements like these rarely happen in a single afternoon—they represent the accumulated patience, decisions, and quiet persistence you brought to the year.`
    );
  } else {
    paragraphs.push(
      `Reaching a moment you can look back on with genuine pride is never accidental. It reflects the consistency and care you invested long before the outcome was visible.`
    );
  }

  return {
    title: 'Your Proudest Moments',
    lead: 'Milestones that defined the high-water marks of your year.',
    paragraphs,
    highlight: ensurePunctuation(extractFirstClause(cleaned)),
  };
}

function buildMemorableMoments(raw: string, year: number): RecapSectionContent | undefined {
  const cleaned = cleanText(raw);
  if (!cleaned) return undefined;

  const sentences = splitSentences(cleaned);
  const converted = sentences.map((s) => ensurePunctuation(toSecondPersonFragment(s)));

  const paragraphs: string[] = [
    `A year is rarely remembered by its calendar dates alone; it stays with us through the scenes that felt unmistakably alive. Looking back on ${year}, the experiences that stayed closest to you were clear: ${lowercaseLead(converted[0])}`,
  ];

  if (converted.length > 1) {
    paragraphs.push(
      `${converted.slice(1).join(' ')} Together, these memories form the emotional texture of ${year}—the moments worth returning to long after the seasons turn.`
    );
  } else {
    paragraphs.push(
      `Holding onto memories like this is how an ordinary calendar turns into a personal archive—something vivid you can revisit whenever you need reminding of what felt good and true in ${year}.`
    );
  }

  return {
    title: 'Moments Worth Remembering',
    lead: 'The experiences and scenes that gave the year its warmth.',
    paragraphs,
    highlight: ensurePunctuation(extractFirstClause(cleaned)),
  };
}

function buildChallengesOvercame(raw: string, year: number): RecapSectionContent | undefined {
  const cleaned = cleanText(raw);
  if (!cleaned) return undefined;

  const sentences = splitSentences(cleaned);
  const converted = sentences.map((s) => ensurePunctuation(toSecondPersonFragment(s)));

  const paragraphs: string[] = [
    `An honest record of ${year} makes room for what was heavy, not only what was bright. Among the hardest things you navigated this year was something real and demanding: ${lowercaseLead(converted[0])}`,
  ];

  if (converted.length > 1) {
    paragraphs.push(
      `${converted.slice(1).join(' ')} Naming what was difficult without minimizing it is a quiet form of courage—and the fact that you are standing on the far side of these months speaks to your resilience.`
    );
  } else {
    paragraphs.push(
      `Difficult chapters rarely feel constructive while you are inside them, yet moving through them with honesty deepens your steadiness. You met this part of ${year} and kept going.`
    );
  }

  return {
    title: 'Challenges You Overcame',
    lead: 'The stretches that tested you and proved your steadiness.',
    paragraphs,
  };
}

function buildLessonsLearned(raw: string, year: number): RecapSectionContent | undefined {
  const cleaned = cleanText(raw);
  if (!cleaned) return undefined;

  const sentences = splitSentences(cleaned);
  const converted = sentences.map((s) => ensurePunctuation(toSecondPersonFragment(s)));

  const paragraphs: string[] = [
    `Every meaningful year leaves behind more than memories—it leaves perspective. From the vantage point of ${year}'s close, what stood out most clearly to you was this insight: ${lowercaseLead(converted[0])}`,
  ];

  if (converted.length > 1) {
    paragraphs.push(
      `${converted.slice(1).join(' ')} Carrying lessons like these forward is how reflection turns into quiet wisdom.`
    );
  } else {
    paragraphs.push(
      `The clearest lessons are often the ones we have to live through to truly understand. This understanding is one of the most durable gifts ${year} has given you.`
    );
  }

  return {
    title: 'Lessons You Learned',
    lead: 'Perspective gained and growth worth carrying forward.',
    paragraphs,
    highlight: ensurePunctuation(extractFirstClause(cleaned)),
  };
}

function buildGratitude(raw: string, year: number): RecapSectionContent | undefined {
  const cleaned = cleanText(raw);
  if (!cleaned) return undefined;

  const sentences = splitSentences(cleaned);
  const converted = sentences.map((s) => ensurePunctuation(toSecondPersonFragment(s)));

  const paragraphs: string[] = [
    `Gratitude has a way of bringing the truest shape of a year into focus. As you reflected on ${year}, what rose to the surface was clear: ${lowercaseLead(converted[0])}`,
  ];

  if (converted.length > 1) {
    paragraphs.push(
      `${converted.slice(1).join(' ')} Pausing to write down what you appreciate preserves the quiet steadiness that supported you throughout the year.`
    );
  } else {
    paragraphs.push(
      `Taking time to recognize who and what sustained you turns passing appreciation into something lasting—a grounding reminder of the good already present in your life.`
    );
  }

  return {
    title: "What You're Grateful For",
    lead: 'The people, moments, and grounding gifts that sustained you.',
    paragraphs,
  };
}

function buildNoteToFutureSelf(input: ReflectionInput): YearmarkRecap['noteToFutureSelf'] {
  const name = cleanText(input.displayName);
  const nextYear = input.year + 1;
  const salutation = name ? `Dear ${name},` : `Dear Future Self,`;

  const lookingAhead = cleanText(input.lookingAhead);
  const lessons = cleanText(input.lessonsLearned);
  const achievement = cleanText(input.biggestAchievement);
  const gratitude = cleanText(input.gratitude);

  const paragraphs: string[] = [];

  if (achievement) {
    paragraphs.push(
      `As you step into ${nextYear}, do not rush past what you accomplished in ${input.year}. Let the pride you earned remind you that steady, patient effort compounds into moments worth celebrating.`
    );
  } else {
    paragraphs.push(
      `As ${input.year} closes and ${nextYear} begins, give yourself credit for showing up through every season—quiet days and turning points alike.`
    );
  }

  if (lookingAhead) {
    const convertedAhead = splitSentences(lookingAhead)
      .map((s) => ensurePunctuation(toSecondPersonFragment(s)))
      .join(' ');
    paragraphs.push(
      `Hold gently to the intentions you set down here: ${lowercaseLead(convertedAhead)} You do not have to accomplish everything at once—only keep returning to what genuinely matters to you.`
    );
  } else if (lessons) {
    paragraphs.push(
      `Trust the clarity you earned this year. When ${nextYear} brings unfamiliar crossroads, return to the perspective you wrote down here and let it steady your pace.`
    );
  } else if (gratitude) {
    paragraphs.push(
      `Carry the gratitude you named in ${input.year} right into the months ahead. Keep noticing the people and small anchors that make a year feel full.`
    );
  } else {
    paragraphs.push(
      `Move into ${nextYear} at an unhurried pace, leaving space for curiosity, rest, and the moments that will one day belong in next year's pages.`
    );
  }

  return {
    salutation,
    paragraphs,
    closing: `With steadiness for ${nextYear}`,
  };
}

function createUniqueYearmarkId(year: number): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `ym-${year}-${crypto.randomUUID()}`;
  }
  const randomSuffix = Math.random().toString(36).slice(2, 9);
  return `ym-${year}-${Date.now()}-${randomSuffix}`;
}

interface GenerateYearmarkOptions {
  existingId?: string | null;
  createdAt?: string | null;
}

function buildMockRecap(
  input: ReflectionInput,
  options?: GenerateYearmarkOptions
): YearmarkRecap {
  const normalized: ReflectionInput = {
    displayName: cleanText(input.displayName),
    year: input.year,
    biggestAchievement: cleanText(input.biggestAchievement),
    memorableMoments: cleanText(input.memorableMoments),
    biggestChallenge: cleanText(input.biggestChallenge),
    lessonsLearned: cleanText(input.lessonsLearned),
    gratitude: cleanText(input.gratitude),
    lookingAhead: cleanText(input.lookingAhead),
  };

  const nowIso = new Date().toISOString();
  const isUpdate = Boolean(options?.existingId);

  return {
    id: options?.existingId || createUniqueYearmarkId(normalized.year),
    year: normalized.year,
    displayName: normalized.displayName,
    generatedAt: options?.createdAt || nowIso,
    updatedAt: isUpdate ? nowIso : undefined,
    generationSource: 'mock',
    oneSentenceSummary: buildOneSentenceSummary(normalized),
    proudestMoments: buildProudestMoments(normalized.biggestAchievement, normalized.year),
    momentsWorthRemembering: buildMemorableMoments(normalized.memorableMoments, normalized.year),
    challengesOvercame: buildChallengesOvercame(normalized.biggestChallenge, normalized.year),
    lessonsLearned: buildLessonsLearned(normalized.lessonsLearned, normalized.year),
    gratitude: buildGratitude(normalized.gratitude, normalized.year),
    noteToFutureSelf: buildNoteToFutureSelf(normalized),
    sourceReflections: normalized,
  };
}

export async function generateYearmark(
  input: ReflectionInput,
  options?: GenerateYearmarkOptions
): Promise<YearmarkRecap> {
  if (countFilledReflectionFields(input) === 0) {
    throw new Error('Please share at least one reflection before generating your Yearmark.');
  }

  if (API_MODE === 'netlify') {
    const payload: GenerateYearmarkRequest = { reflection: input };
    const response = await fetch(NETLIFY_FUNCTION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      let message = 'Unable to generate your Yearmark right now. Please try again.';
      try {
        const errBody = (await response.json()) as { error?: string };
        if (errBody?.error) message = errBody.error;
      } catch {
        // Keep default friendly message
      }
      throw new Error(message);
    }

    const data = (await response.json()) as GenerateYearmarkResponse;
    if (!data?.recap || data.recap.generationSource !== 'netlify-ai-gateway') {
      throw new Error('Yearmark did not receive a verified live AI response. Please try again later.');
    }
    if (
      typeof data.recap.oneSentenceSummary !== 'string' ||
      !data.recap.oneSentenceSummary.trim() ||
      !Array.isArray(data.recap.noteToFutureSelf?.paragraphs) ||
      data.recap.noteToFutureSelf.paragraphs.length === 0
    ) {
      throw new Error('The AI recap response was incomplete. Please try again.');
    }

    const nowIso = new Date().toISOString();
    return {
      ...data.recap,
      id: options?.existingId || data.recap.id || createUniqueYearmarkId(input.year),
      generatedAt: options?.createdAt || data.recap.generatedAt || nowIso,
      updatedAt: options?.existingId ? nowIso : undefined,
    };
  }

  if (API_MODE === 'mock') {
    await new Promise((resolve) => window.setTimeout(resolve, 300));
    return buildMockRecap(input, options);
  }

  throw new Error('Yearmark is not configured for live AI generation. Please check the deployment settings.');
}

export function formatRecapAsPlainText(recap: YearmarkRecap): string {
  const lines: string[] = [];
  const headingName = recap.displayName ? ` — ${recap.displayName}` : '';

  lines.push(`YEARMARK ${recap.year}${headingName}`);
  lines.push('Every year leaves a mark.');
  lines.push('==================================================');
  lines.push('');
  lines.push('YOUR YEAR IN ONE SENTENCE');
  lines.push(`"${recap.oneSentenceSummary}"`);
  lines.push('');

  const optionalSections = [
    recap.proudestMoments,
    recap.momentsWorthRemembering,
    recap.challengesOvercame,
    recap.lessonsLearned,
    recap.gratitude,
  ].filter((section): section is RecapSectionContent => Boolean(section));

  for (const section of optionalSections) {
    lines.push(section.title.toUpperCase());
    lines.push('--------------------------------------------------');
    for (const paragraph of section.paragraphs) {
      lines.push(paragraph);
      lines.push('');
    }
  }

  lines.push('A NOTE TO YOUR FUTURE SELF');
  lines.push('--------------------------------------------------');
  lines.push(recap.noteToFutureSelf.salutation);
  lines.push('');
  for (const paragraph of recap.noteToFutureSelf.paragraphs) {
    lines.push(paragraph);
    lines.push('');
  }
  lines.push(recap.noteToFutureSelf.closing);
  lines.push('');
  lines.push('— Created with Yearmark');

  return lines.join('\n').trim();
}

export const SAMPLE_RECAP: YearmarkRecap = {
  id: 'sample-2026-claire',
  year: 2026,
  displayName: 'Claire Bennett',
  generatedAt: '2026-12-11T10:00:00.000Z',
  isSample: true,
  generationSource: 'mock',
  oneSentenceSummary:
    '2026 was a year of deliberate roots and steady craft—where stepping away from constant urgency made space for your proudest work and deepest connections.',
  proudestMoments: {
    title: 'Your Proudest Moments',
    lead: 'Milestones that defined the high-water marks of your year.',
    paragraphs: [
      'When you look back on 2026, completing your independent architectural lighting monograph stands unmistakably at the center. After eighteen months of early mornings, revised drawings, and patient editing, holding the finished first print run turned a long-held ambition into something tangible.',
      'Just as meaningful was finishing your first half-marathon in October—not for the finish-line clock, but for the quiet discipline of training through warm August mornings and proving to yourself that steady rhythms outperform hurried bursts.',
    ],
    highlight: 'Completing the monograph after eighteen months of quiet morning work.',
  },
  momentsWorthRemembering: {
    title: 'Moments Worth Remembering',
    lead: 'The experiences and scenes that gave the year its warmth.',
    paragraphs: [
      'Some of the year’s richest hours arrived without an itinerary: the late-September week along the Scottish coast with your sister, walking wet coastal paths in wool sweaters and talking late over bowls of soup while rain tapped the cottage glass.',
      'Closer to home, Sunday dinners around the wooden table you restored in spring became a quiet anchor—unhurried evenings with friends where phones stayed in coat pockets and conversations stretched past midnight.',
    ],
    highlight: 'Rainy coastal walks in September and unhurried Sunday dinners at home.',
  },
  challengesOvercame: {
    title: 'Challenges You Overcame',
    lead: 'The stretches that tested you and proved your steadiness.',
    paragraphs: [
      'Spring brought a sudden restructuring at your studio that left your routine uncertain for nearly two months. Navigating that stretch required honest conversations, financial recalibration, and learning to sit with unanswered questions without rushing into the wrong next step.',
      'Rather than forcing certainty before it was ready, you gave yourself room to choose thoughtfully—and emerged on the other side with clearer boundaries around how you want to spend your energy.',
    ],
  },
  lessonsLearned: {
    title: 'Lessons You Learned',
    lead: 'Perspective gained and growth worth carrying forward.',
    paragraphs: [
      '2026 taught you that pace is not a measure of progress. The projects and relationships that flourished most were the ones you gave unhurried attention rather than fragmented urgency.',
      'You also discovered that asking for help early—before exhaustion sets in—is not a sign of falling short, but a quieter, wiser way to stay whole.',
    ],
    highlight: 'Pace is not a measure of progress; unhurried attention compounds.',
  },
  gratitude: {
    title: "What You're Grateful For",
    lead: 'The people, moments, and grounding gifts that sustained you.',
    paragraphs: [
      'Above all, you felt deep gratitude for your sister Hannah’s steadiness during a turbulent spring, for friends who checked in without expecting an occasion, and for the neighborhood trail that became your daily reset.',
      'Even the smaller rituals—morning coffee before the city woke, handwritten postcards from friends abroad, and quiet Friday afternoons—gave the year a warmth worth keeping.',
    ],
  },
  noteToFutureSelf: {
    salutation: 'Dear Claire,',
    paragraphs: [
      'As you step into 2027, remember how much steadier you became when you stopped treating every week like a sprint. The work you are proudest of was built in calm, protected mornings—guard that space generously.',
      'Carry your intention to spend more time outdoors, keep the Sunday dinner table full, and say yes only to commitments that leave room to breathe. You have already proven you can meet change with grace.',
    ],
    closing: 'With steadiness for 2027',
  },
  sourceReflections: {
    displayName: 'Claire Bennett',
    year: 2026,
    biggestAchievement:
      'Completed my independent architectural lighting monograph after 18 months of early mornings, and ran my first half-marathon in October.',
    memorableMoments:
      'A rainy September week along the Scottish coast with my sister Hannah, and hosting unhurried Sunday dinners around the wooden table I restored in spring.',
    biggestChallenge:
      'Navigating a sudden restructuring at my studio in spring and sitting with two months of uncertainty before choosing my next chapter.',
    lessonsLearned:
      'Pace is not a measure of progress. Unhurried attention produces my best work, and asking for help early keeps me grounded.',
    gratitude:
      'My sister Hannah’s steady support, friends who showed up without needing an occasion, and quiet morning walks on the trail near home.',
    lookingAhead:
      'Protect slow mornings for creative work, spend more weekends outdoors, and keep the Sunday dinner tradition alive throughout 2027.',
  },
};
