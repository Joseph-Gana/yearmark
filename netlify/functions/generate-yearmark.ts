import { GoogleGenAI } from '@google/genai';

type Reflection = {
  displayName?: unknown; year?: unknown; biggestAchievement?: unknown;
  memorableMoments?: unknown; biggestChallenge?: unknown; lessonsLearned?: unknown;
  gratitude?: unknown; lookingAhead?: unknown;
};
type CleanReflection = {
  displayName: string; year: number; biggestAchievement: string; memorableMoments: string;
  biggestChallenge: string; lessonsLearned: string; gratitude: string; lookingAhead: string;
};
const headers = { 'Content-Type': 'application/json; charset=utf-8' };
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers });
const clean = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/\r\n/g, '\n').trim().slice(0, max) : '';

function validate(body: unknown): CleanReflection {
  if (!body || typeof body !== 'object' || !(body as {reflection?: Reflection}).reflection) {
    throw new Error('Invalid request payload.');
  }
  const raw = (body as {reflection: Reflection}).reflection;
  const year = Number(raw.year);
  if (!Number.isInteger(year) || year < 1950 || year > 2100) throw new Error('Please select a valid calendar year.');
  const r: CleanReflection = {
    displayName: clean(raw.displayName, 80), year,
    biggestAchievement: clean(raw.biggestAchievement, 2000),
    memorableMoments: clean(raw.memorableMoments, 2000),
    biggestChallenge: clean(raw.biggestChallenge, 2000),
    lessonsLearned: clean(raw.lessonsLearned, 2000),
    gratitude: clean(raw.gratitude, 2000),
    lookingAhead: clean(raw.lookingAhead, 2000),
  };
  if (![r.biggestAchievement,r.memorableMoments,r.biggestChallenge,r.lessonsLearned,r.gratitude,r.lookingAhead].some(Boolean)) {
    throw new Error('Please provide at least one reflection response before generating.');
  }
  return r;
}
const paragraphs = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').map(x => x.trim()).filter(Boolean).slice(0,3) : [];
function section(v: unknown, title: string, lead: string) {
  if (!v || typeof v !== 'object') return undefined;
  const s = v as Record<string, unknown>;
  const p = paragraphs(s.paragraphs);
  if (!p.length) return undefined;
  const h = typeof s.highlight === 'string' ? s.highlight.trim() : '';
  return { title, lead: typeof s.lead === 'string' && s.lead.trim() ? s.lead.trim() : lead, paragraphs: p, ...(h ? {highlight:h} : {}) };
}
function makePrompt(r: CleanReflection) {
  return `You are Yearmark's thoughtful editorial writer. Create a polished personal year-in-review using only the user's own reflections.
Rules: Never invent facts, people, events, dates, numbers, achievements, relationships, feelings or outcomes. Preserve the user's meaning and first-person perspective. Improve clarity and flow without adding unsupported detail. Omit optional sections whose matching answer is empty. The future-self note may encourage but must not claim unsupported facts. Return only valid JSON, no markdown.
Return this shape:
{"oneSentenceSummary":"one grounded sentence","proudestMoments":{"title":"Your Proudest Moments","lead":"short lead","paragraphs":["1-3 paragraphs"],"highlight":"optional"},"momentsWorthRemembering":{"title":"Moments Worth Remembering","lead":"short lead","paragraphs":["1-3 paragraphs"],"highlight":"optional"},"challengesOvercame":{"title":"Challenges You Overcame","lead":"short lead","paragraphs":["1-3 paragraphs"]},"lessonsLearned":{"title":"Lessons You Learned","lead":"short lead","paragraphs":["1-3 paragraphs"],"highlight":"optional"},"gratitude":{"title":"What You're Grateful For","lead":"short lead","paragraphs":["1-3 paragraphs"]},"noteToFutureSelf":{"salutation":"Dear name or Future Self,","paragraphs":["one or two paragraphs"],"closing":"With steadiness for next year"}}
Include only the optional sections supported by non-empty answers. Always include oneSentenceSummary and noteToFutureSelf.
YEAR: ${r.year}
NAME: ${r.displayName || '(not provided)'}
BIGGEST ACHIEVEMENT: ${r.biggestAchievement || '(not provided)'}
MEMORABLE MOMENTS: ${r.memorableMoments || '(not provided)'}
BIGGEST CHALLENGE: ${r.biggestChallenge || '(not provided)'}
LESSONS LEARNED: ${r.lessonsLearned || '(not provided)'}
GRATITUDE: ${r.gratitude || '(not provided)'}
LOOKING AHEAD: ${r.lookingAhead || '(not provided)'}`;
}
export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') return reply({error:'Method not allowed. Use POST.'},405);
  let body: unknown;
  try { body = await request.json(); } catch { return reply({error:'Request body must be valid JSON.'},400); }
  let r: CleanReflection;
  try { r = validate(body); } catch (e) { return reply({error:e instanceof Error ? e.message : 'Invalid reflection.'},400); }

  // Netlify injects these values into Functions when AI Gateway is enabled.
  if (!process.env.GEMINI_API_KEY || !process.env.GOOGLE_GEMINI_BASE_URL) {
    return reply({error:'Netlify AI Gateway is unavailable for this deployment. Check that AI features are enabled for this Netlify site.'},503);
  }
  try {
    const ai = new GoogleGenAI({});
    const result = await ai.models.generateContent({
      model: process.env.YEARMARK_AI_MODEL || 'gemini-3.5-flash-lite',
      contents: makePrompt(r),
      config: { responseMimeType:'application/json', temperature:0.55, maxOutputTokens:2200 },
    });
    if (!result.text?.trim()) return reply({error:'The AI service returned an empty response. Please try again.'},502);
    const data = JSON.parse(result.text.trim()) as Record<string, unknown>;
    const note = data.noteToFutureSelf as Record<string, unknown> | undefined;
    const noteParagraphs = paragraphs(note?.paragraphs);
    const summary = typeof data.oneSentenceSummary === 'string' ? data.oneSentenceSummary.trim() : '';
    if (!summary || !noteParagraphs.length) throw new Error('Incomplete AI response');
    const now = new Date().toISOString();
    const name = r.displayName;
    return reply({recap:{
      id:`ym-${r.year}-${crypto.randomUUID()}`, year:r.year, displayName:name,
      generatedAt:now, generationSource:'netlify-ai-gateway', oneSentenceSummary:summary,
      proudestMoments:section(data.proudestMoments,'Your Proudest Moments','Your achievements.'),
      momentsWorthRemembering:section(data.momentsWorthRemembering,'Moments Worth Remembering','Your memorable moments.'),
      challengesOvercame:section(data.challengesOvercame,'Challenges You Overcame','Your challenges.'),
      lessonsLearned:section(data.lessonsLearned,'Lessons You Learned','Your lessons.'),
      gratitude:section(data.gratitude,"What You're Grateful For",'Your gratitude.'),
      noteToFutureSelf:{
        salutation:typeof note?.salutation==='string' ? note.salutation : (name ? `Dear ${name},` : 'Dear Future Self,'),
        paragraphs:noteParagraphs,
        closing:typeof note?.closing==='string' ? note.closing : `With steadiness for ${r.year+1}`,
      },
      sourceReflections:r,
    }});
  } catch (error) {
    console.error('[Yearmark] AI Gateway request failed:',error);
    return reply({error:'Yearmark could not create your recap right now. Please try again in a moment.'},502);
  }
}
