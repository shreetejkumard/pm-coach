# PM Coach: Product Management Mock Interviewer

I built PM Coach to practice Product Management interviews when you do not have another PM around to grill you. Instead of giving generic chat replies, it reads your resume and target job description, runs a structured multi-turn mock interview, asks follow-up questions, and scores your transcript against a PM rubric.

## What It Does

1. **Setup (`src/components/SetupPage.jsx`)**
   * Pick your target PM role, interview round (Product Sense, Product Strategy, Product Estimates, Metrics & Execution, RCA, Behavioral, or Company Culture), and session timer.
   * Paste your resume and target job description, or upload PDF/TXT files (parsed locally in the browser using `pdf.js`).
   * Paste your AI API key once in **AI API Settings**. It supports Google Gemini, Groq, OpenAI, and Anthropic Claude keys and detects the provider automatically.

2. **Text Interview with Voice Dictation (`src/components/InterviewPage.jsx`)**
   * Starts with a tailored case question and asks if you have clarifying questions before jumping into a solution.
   * Tracks your progress across clarifying, structured response, and follow-up defense.
   * Includes a **Voice Input** microphone button so you can speak your answer and paste it directly into the text box as text, or just type normally.

3. **Rubric Evaluation & Review**
   * Evaluates your full transcript across five dimensions: **Relevance, Structure, Specificity, Business Impact, and Clarity**.
   * Quotes phrases from your actual answers as evidence, highlights gaps or red flags, and shows an example of how to tighten your response.
   * Lets you flag inaccurate feedback (saved locally in `localStorage`) and export the full chat and scorecard as JSON.

## How the Rubric & Guardrails Work

* **Evaluation Dataset (`EVALUATION_SHEET.csv`):** Contains calibration examples across setup, clarifying, follow-ups, rubric scoring, and UX guardrails.
* **Server-Side Eval RAG (`src/lib/evalRag.js`):** Parses `EVALUATION_SHEET.csv` at runtime, picks the top matching calibration anchors for your active round and company, and injects them into the interviewer and evaluator prompts.
* **Basic Guardrails:** Enforces a 15-word minimum answer check before evaluation, clamps dimension scores between 1 and 10, and computes `overallScore` directly from the five dimension scores on the server.

## Tech Stack

* **Frontend:** Next.js 15 (App Router), React 19, Tailwind CSS, Lucide Icons, `pdfjs-dist`
* **Backend:** Next.js Route Handlers (`/api/interview/start`, `/api/interview/chat`, `/api/interview/evaluate`, `/api/eval-status`)
* **AI Client (`src/lib/aiClient.js`):** Direct REST calls to Gemini, Groq, OpenAI, and Anthropic Claude using your own API key (stored in browser `localStorage` or `.env.local`)

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. *(Optional)* Add a server-side key in `.env.local` if you do not want to paste one in the UI:
   ```env
   GEMINI_API_KEY=your_key_here
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```
   *(On Windows PowerShell, if `npm` is blocked by execution policy, run `npm.cmd run dev` instead.)*
4. Open `http://localhost:3000`.
