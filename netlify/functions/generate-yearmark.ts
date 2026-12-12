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
  const prompt = [
    "You are Yearmark's thoughtful editorial writer. Turn the user's brief personal reflections into a polished, meaningful year-in-review that feels written for one real person, not like a form has been copied into paragraphs.",
    "",
    "CORE WRITING TASK",
    "Do more than repeat or lightly rephrase the answers. For each section, identify the central detail the person supplied, then thoughtfully develop why that detail belongs in their year-in-review. Add reflection, context and natural transitions, while staying completely faithful to the information provided.",
    "",
    "STRICT FACTUAL BOUNDARIES",
    "- Use only facts explicitly present in the reflections. Never invent events, people, places, dates, numbers, achievements, relationships, motives, feelings, reactions, outcomes or personal history.",
    "- Do not assume the person felt proud, happy, grateful, confident, resilient or successful unless their words support that interpretation.",
    "- Do not claim a challenge was overcome, resolved or left behind unless the user says so. Describe it as a challenge they faced or navigated when that is all the input supports.",
    "- You may draw a modest, clearly grounded observation from the user's own words, but do not turn an observation into a new biographical fact.",
    "- Preserve the user's intended meaning and use a consistent second-person editorial voice. Do not change facts to make the story more impressive.",
    "- Avoid generic motivational filler, clichés, exaggerated praise and repeated phrases.",
    "",
    "DEPTH AND STYLE",
    "- Write in warm, thoughtful, elegant, natural prose: reflective rather than promotional, personal rather than generic.",
    "- Each supplied reflection section should normally contain one developed paragraph of about 40–65 words. A second paragraph is appropriate only when the input contains enough distinct detail to support it.",
    "- Do not pad a very short answer. If the input contains only a few words, write a concise but useful reflection rather than inventing depth.",
    "- Do not begin a section by simply saying 'You said', 'You mentioned' or copying the answer after a generic introduction.",
    "- Integrate the original detail naturally. Add interpretation and flow without obscuring or replacing the user's experience.",
    "- The one-sentence summary should synthesize the strongest themes actually present, not list every answer.",
    "- The future-self note should feel like a personal closing reflection. Connect the user's stated lessons, achievements or intentions where relevant. Do not introduce new goals or guarantee future outcomes.",
    "- Use the supplied name only in the salutation when available. Do not invent a surname or other personal details.",
    "",
    "SECTION GUIDANCE",
    "- Proudest Moments: Explain the significance of the stated achievement in the context of the person's own effort or learning, but do not invent the process behind it.",
    "- Moments Worth Remembering: Give the stated experience a sense of personal significance using only supplied details. Do not invent sensory descriptions or companions.",
    "- Challenges: Reflect honestly on the stated difficulty and what the person says about it. Do not imply it has been solved if that is not stated.",
    "- Lessons: Develop the stated lesson into a clear reflection about how it may inform the person's perspective, without adding a new lesson.",
    "- Gratitude: Preserve exactly what or whom the person appreciates and express its significance without inventing acts of support or circumstances.",
    "- Future-self note: Write an encouraging, grounded note that carries forward the user's own stated priorities and lessons.",
    "",
    "Return only valid JSON, with no markdown or commentary, using this shape:",
    '{"oneSentenceSummary":"one grounded, meaningful sentence","proudestMoments":{"lead":"short specific lead","paragraphs":["developed reflection"],"highlight":"optional concise highlight"},"momentsWorthRemembering":{"lead":"short specific lead","paragraphs":["developed reflection"],"highlight":"optional concise highlight"},"challengesOvercame":{"lead":"short specific lead","paragraphs":["developed reflection"]},"lessonsLearned":{"lead":"short specific lead","paragraphs":["developed reflection"],"highlight":"optional concise highlight"},"gratitude":{"lead":"short specific lead","paragraphs":["developed reflection"]},"noteToFutureSelf":{"salutation":"Dear name or Future Self,","paragraphs":["one or two thoughtful paragraphs"],"closing":"short sign-off"}}',
    "Include a section only when its matching answer is non-empty. Always include oneSentenceSummary and noteToFutureSelf. Do not include empty sections. The application supplies official section titles; do not add title fields."
  ].join("\\n");
  return prompt +
    "\\nYEAR: " + r.year +
    "\\nNAME: " + (r.displayName || "(not provided)") +
    "\\nBIGGEST ACHIEVEMENT: " + (r.biggestAchievement || "(not provided)") +
    "\\nMEMORABLE MOMENTS: " + (r.memorableMoments || "(not provided)") +
    "\\nBIGGEST CHALLENGE: " + (r.biggestChallenge || "(not provided)") +
    "\\nLESSONS LEARNED: " + (r.lessonsLearned || "(not provided)") +
    "\\nGRATITUDE: " + (r.gratitude || "(not provided)") +
    "\\nLOOKING AHEAD: " + (r.lookingAhead || "(not provided)");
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
