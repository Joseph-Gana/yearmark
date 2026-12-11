/**
 * Netlify Function Scaffold — Future Netlify AI Gateway Integration
 *
 * Endpoint: POST /.netlify/functions/generate-yearmark
 *
 * IMPORTANT:
 * - During the initial frontend-only build, the client operates in mock mode
 *   (VITE_YEARMARK_API_MODE=mock) and does not call this endpoint or consume
 *   any AI credits.
 * - When ready to activate live AI generation, configure NETLIFY_AI_GATEWAY_URL
 *   and NETLIFY_AI_GATEWAY_TOKEN in your Netlify site environment variables,
 *   wire the marked section below, and set VITE_YEARMARK_API_MODE=netlify.
 */

interface IncomingReflection {
  displayName?: unknown;
  year?: unknown;
  biggestAchievement?: unknown;
  memorableMoments?: unknown;
  biggestChallenge?: unknown;
  lessonsLearned?: unknown;
  gratitude?: unknown;
  lookingAhead?: unknown;
}

interface SanitizedReflection {
  displayName: string;
  year: number;
  biggestAchievement: string;
  memorableMoments: string;
  biggestChallenge: string;
  lessonsLearned: string;
  gratitude: string;
  lookingAhead: string;
}

const MAX_NAME_LENGTH = 80;
const MAX_FIELD_LENGTH = 2000;

function sanitizeString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n/g, '\n').trim().slice(0, maxLength);
}

function validateAndSanitize(payload: unknown): {
  valid: boolean;
  error?: string;
  data?: SanitizedReflection;
} {
  if (!payload || typeof payload !== 'object') {
    return { valid: false, error: 'Invalid request payload.' };
  }

  const container = payload as { reflection?: IncomingReflection };
  const input = container.reflection;
  if (!input || typeof input !== 'object') {
    return { valid: false, error: 'Missing reflection object.' };
  }

  const rawYear = Number(input.year);
  if (!Number.isInteger(rawYear) || rawYear < 1950 || rawYear > 2100) {
    return { valid: false, error: 'Please select a valid calendar year.' };
  }

  const data: SanitizedReflection = {
    displayName: sanitizeString(input.displayName, MAX_NAME_LENGTH),
    year: rawYear,
    biggestAchievement: sanitizeString(input.biggestAchievement, MAX_FIELD_LENGTH),
    memorableMoments: sanitizeString(input.memorableMoments, MAX_FIELD_LENGTH),
    biggestChallenge: sanitizeString(input.biggestChallenge, MAX_FIELD_LENGTH),
    lessonsLearned: sanitizeString(input.lessonsLearned, MAX_FIELD_LENGTH),
    gratitude: sanitizeString(input.gratitude, MAX_FIELD_LENGTH),
    lookingAhead: sanitizeString(input.lookingAhead, MAX_FIELD_LENGTH),
  };

  const hasAtLeastOneField = [
    data.biggestAchievement,
    data.memorableMoments,
    data.biggestChallenge,
    data.lessonsLearned,
    data.gratitude,
    data.lookingAhead,
  ].some((field) => field.length > 0);

  if (!hasAtLeastOneField) {
    return {
      valid: false,
      error: 'Please provide at least one reflection response before generating.',
    };
  }

  return { valid: true, data };
}

export function buildYearmarkAiPrompt(reflection: SanitizedReflection): string {
  const sections: string[] = [
    `Year: ${reflection.year}`,
    reflection.displayName ? `Name: ${reflection.displayName}` : 'Name: (not provided)',
    reflection.biggestAchievement ? `Biggest achievement: ${reflection.biggestAchievement}` : '',
    reflection.memorableMoments ? `Memorable moments: ${reflection.memorableMoments}` : '',
    reflection.biggestChallenge ? `Biggest challenge: ${reflection.biggestChallenge}` : '',
    reflection.lessonsLearned ? `Lessons learned: ${reflection.lessonsLearned}` : '',
    reflection.gratitude ? `Gratitude: ${reflection.gratitude}` : '',
    reflection.lookingAhead ? `Looking ahead: ${reflection.lookingAhead}` : '',
  ].filter(Boolean);

  return [
    'You are the editorial writer for Yearmark, a calm and reflective personal year-in-review publication.',
    'Rules:',
    '1. Write warmly, clearly, and naturally—like a thoughtful personal essay.',
    '2. NEVER invent events, names, numbers, achievements, or relationships not provided by the user.',
    '3. If a reflection field was not provided, omit that corresponding section key from the JSON output.',
    '4. Return strictly valid JSON matching the YearmarkRecap schema.',
    '',
    'User Reflections:',
    ...sections,
  ].join('\n');
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed. Use POST.' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Request body must be valid JSON.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const validation = validateAndSanitize(body);
  if (!validation.valid || !validation.data) {
    return new Response(JSON.stringify({ error: validation.error }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const gatewayUrl = process.env.NETLIFY_AI_GATEWAY_URL;
  const gatewayToken = process.env.NETLIFY_AI_GATEWAY_TOKEN;

  if (!gatewayUrl || !gatewayToken) {
    return new Response(
      JSON.stringify({
        error:
          'Netlify AI Gateway is not configured yet. Keep VITE_YEARMARK_API_MODE=mock during initial frontend preview.',
      }),
      {
        status: 501,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  return new Response(
    JSON.stringify({
      error: 'Live Netlify AI Gateway request handler is scaffolded and awaiting activation.',
    }),
    {
      status: 501,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}
