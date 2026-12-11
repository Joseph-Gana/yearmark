# Yearmark

**Every year leaves a mark.**

Yearmark is a personal year-in-review app. It guides people through a set of optional reflections and turns their answers into a polished recap they can keep, copy, or download as a PDF.

**Live app:** https://yearmark.netlify.app/

## Features

- Five-step reflection flow for highlights, growth, gratitude, and intentions.
- AI-generated personal year-in-review.
- Optional chapters are omitted when the matching reflection is blank.
- Copy recap text and download a PDF.
- Save multiple editions and unfinished drafts in the current browser.
- Reopen, edit, or delete saved editions.
- No account or registration required.

## How it works

1. A visitor enters a year and optional display name.
2. They complete any reflection prompts they choose.
3. When they select **Generate My Yearmark**, the browser sends their answers to a Netlify Function.
4. The function validates and limits the submitted fields, then requests a recap using Google's Gemini model through **Netlify AI Gateway** and the `@google/genai` SDK.
5. The generated recap is returned to the browser and saved locally.

Netlify AI Gateway is Yearmark's featured Netlify primitive. The AI request runs server-side; provider credentials are not embedded in browser code.

## Privacy

- No account is required.
- Unfinished drafts and saved recaps are stored in the visitor's browser using local storage. They are not synced between devices.
- When a visitor chooses to generate a recap, the reflection answers are transmitted to the Yearmark Netlify Function and processed through Netlify AI Gateway and the selected model provider. Do not submit information you do not want processed by an AI service.
- Netlify's AI Gateway documentation describes its prompt and response handling: [Netlify AI Gateway](https://docs.netlify.com/build/ai-gateway/overview/).
- Clearing Yearmark data removes locally saved drafts and editions from that browser. It cannot undo a request already sent for processing.

## Technology

- React and TypeScript
- Vite
- Tailwind CSS
- Netlify Functions
- Netlify AI Gateway
- Google Gemini via `@google/genai`
- `jspdf` for PDF export
- Browser `localStorage` for persistence

## Run locally

Requirements: Node.js and npm.

```bash
npm install
cp .env.example .env
npm run dev
```

The app defaults to live Netlify AI generation. To test the function locally, link the repository to your Netlify site and use the Netlify CLI:

```bash
npx netlify login
npx netlify link
npx netlify dev
```

For intentional frontend-only development without AI requests, set this build-time variable:

```bash
VITE_YEARMARK_API_MODE=mock
```

Mock mode is a development convenience, not the live AI experience.

## Netlify setup

The repository includes `netlify.toml` for the Vite build and Functions directory.

1. Enable Netlify AI features / AI Gateway for the site.
2. Set the build environment variable `VITE_YEARMARK_API_MODE=netlify`.
3. Optionally set the server-side `YEARMARK_AI_MODEL` variable to a model supported by your Netlify AI Gateway account. The function currently defaults to `gemini-3.5-flash-lite`.
4. Trigger a new build so the `VITE_` variable is included in the client bundle.

Netlify injects `GEMINI_API_KEY` and `GOOGLE_GEMINI_BASE_URL` into supported Functions when AI Gateway is enabled. Never hardcode credentials or expose them through `VITE_` variables.

See the [Netlify AI Gateway quickstart](https://docs.netlify.com/build/ai-gateway/quickstart-for-ai-gateway/).

## Project structure

```
src/
  components/       UI components and reflection/results screens
  services/         Recap generation client and browser storage
  types/            Shared TypeScript data types
netlify/
  functions/
    generate-yearmark.ts
netlify.toml
```

## Important behavior

- The AI prompt instructs the model not to invent personal facts and to omit sections without matching reflection answers.
- The function validates the year, sanitizes text, and limits field lengths before calling the model.
- If live AI generation fails, the app shows an error; it does not silently substitute mock content.
- The sample recap is demonstration content and is not generated from a visitor's answers.

## License

No license has been specified for this repository. All rights remain with the project owner unless a license is added.
