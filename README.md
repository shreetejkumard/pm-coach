# PM Coach — Virtual Product Management Mock Interviewer

> A concise Notion-style product evidence summary covering the user problem, AI workflow, live Eval-RAG calibration, failure modes, guardrails, architecture, and real-user validation plan.

## Portfolio Evidence Links
- **Live Product (Vercel):** `https://pm-coach.vercel.app` *(update with your live Vercel URL)*
- **Evaluation & User-Testing Dataset:** [EVALUATION_SHEET.csv](./EVALUATION_SHEET.csv)
- **Loom Walkthrough (3–5 min):** `[Add Loom video link]`
- **Full Notion Case / Evidence Page:** `[Add Notion page link]`

---

## 1. Real User Problem
- **Target Users:** Aspiring and transitioning PMs preparing for **AI PM, APM, PM Intern, B2B/SaaS PM, Growth PM, and B2C PM** interviews.
- **Core Pain:** Candidates practicing solo rarely have experienced PM peers available on demand to conduct realistic mock interviews. Practicing mentally or with non-PM friends gives zero calibrated signal on clarifying questions, prioritization, metrics, or root-cause isolation.
- **Manual Workaround Replaced:** Expensive 1:1 mock coaching or static question lists that cannot adapt to a candidate's Resume + JD or probe gaps in real time.

---

## 2. End-to-End Product Workflow (`Input → Processing → Output → Human Review`)
1. **Interview Studio Setup (`SetupPage.jsx`):**
   - Candidate selects **Target PM Role**, **Interview Theme** (`Any` or 7 PM domains: *Product Sense, Product Strategy, Product Estimates, Metrics & Execution, RCA, Behavioral, Company Culture*), **Manual Scrollable Timer** (`0–180` mins), and optional **Voice Mode**.
   - Candidate pastes (unlimited length) or uploads PDF/TXT files for both **Resume** and **Target JD** (parsed locally via `pdf.js`).
   - Clicking **Start Mock Interview** pre-reads Resume, JD, Role, and Theme on `/api/interview/start` *before* entering the interview room so the session opens immediately with a tailored, company-attributed question (`Asked at <Company>`).
2. **Interactive Interview Room (`InterviewPage.jsx`):**
   - Opens by asking: *"Before you dive into a solution, do you have any clarifying questions?"*
   - Conducts a multi-turn interview (`/api/interview/chat`) with a live countdown clock and **4-Stage Progress HUD**: clarifies Scope/Goals/Constraints without leaking solutions, then probes the structured response with targeted follow-ups.
3. **5-Dimension Rubric & Rewrite (`Interview is Completed`):**
   - Evaluates the full chat transcript (`/api/interview/evaluate`) across **Relevance, Structure, Specificity, Business Impact, and Clarity** with color-coded progress bars.
   - Surfaces evidence-grounded **Strengths**, **Gaps & Red Flags**, and an **Overall Perfect Answer** showing how the candidate's specific response can be delivered at a 10/10 Senior PM bar.
4. **Human-in-the-Loop Review:**
   - Candidates can **Flag Inaccurate Feedback** (persisted to `pm_coach_flagged_evals` in `localStorage` and viewable in `EvalsModal`) and **Export Chat & Feedback** as JSON.

---

## 3. Evals & Server-Side Eval-RAG Calibration
- **77-Row Golden Eval & Testing Dataset:** [EVALUATION_SHEET.csv](./EVALUATION_SHEET.csv) covers 6 stages (`01_Setup_&_PreRead`, `02_Clarifying_Chat`, `03_FollowUp_Probing`, `04_Rubric_Calibration`, `05_Guardrails_&_UX`, `06_Real_User_Testing`).
- **Good vs. Bad Output Standard:**
  - *Bad:* Generic praise (*"Great answer! 8/10"*) without quoting the candidate or flagging missing metrics/clarifying discipline.
  - *Good:* Quotes exact candidate phrases, differentiates all 5 rubric scores, and enforces PM domain standards (justified Scope/Goal/Constraint clarifying, Supply-Side bottlenecks & sanity checks in Guesstimates, MECE System/External/Internal isolation in RCA, Stakeholder Value-Intersection North Star + L0/L1 & Positive/Negative launch gates in Metrics/Execution, Revenue levers & Porter's 5 Forces in Strategy/GTM).
- **Live Server-Side Eval-RAG (`src/lib/evalRag.js`):** Reads `EVALUATION_SHEET.csv` at runtime via an RFC-4180 CSV parser, ranks the top 6 calibration anchors matching the active round and company, and injects them into `/api/interview/chat` and `/api/interview/evaluate`. Updating `EVALUATION_SHEET.csv` upgrades live interviewer & grader behavior without touching application code.

---

## 4. Failure Modes, Guardrails & Fallbacks
| Failure Mode | Implemented Guardrail / Recovery |
| :--- | :--- |
| **Generic praise on empty/trivial answers** | Client & server **15-word minimum completion gate** (`120+` words recommended, no maximum limit); empty-send check blocks blank chat calls. |
| **Hallucinated quotes or score/average mismatch** | Evidence-grounding prompt rule + deterministic `normalizeAndVerifyEvaluation()` clamping dimensions (`1–10`) and recomputing `overallScore` as their true mean. |
| **Missing, invalid, or rate-limited API keys** | Strict API-key guard opens `SettingsModal` before start; `try/catch` chat rollback restores unsent drafts on network errors; OpenRouter multi-model fallback retries across backup models. |
| **Confident-but-wrong AI feedback** | **Flag Inaccurate Feedback** logs `{ timestamp, company, role, round, question, overallScore }` to `localStorage` for review and conversion into new eval rows. |

---

## 5. Architecture & Coding Style
- **Full-Stack Next.js 15 (App Router) + React 19 + Tailwind CSS:**
  - **UI Components (`src/components/`):** `Header`, `SetupPage` (2-column Interview Studio with reusable `DocumentField`), `InterviewPage` (Split Interview Room with Live Progress HUD + Voice Mode TTS/STT), `SettingsModal`, and `EvalsModal`.
  - **Serverless API Layer (`src/app/api/` & `src/lib/`):** `GET /api/eval-status`, `POST /api/interview/start`, `POST /api/interview/chat`, and `POST /api/interview/evaluate`, backed by `evalRag.js` and `aiClient.js`, with `outputFileTracingIncludes` bundling `EVALUATION_SHEET.csv` into Vercel serverless functions.
- **Coding Style & Privacy:** Clean separation between presentation components, Next.js route handlers, prompt builders, and deterministic validation helpers; in-browser PDF parsing (`pdf.js`) and Web Speech API; API keys stored only in browser `localStorage` or `.gitignore`-protected `.env.local`.

---

## 6. Real User Testing & Success Metrics
- **Validation Plan (`USER-01`–`USER-10`):** Test with **5 external PM job seekers** (APM, AI PM, PM Intern, B2B, Growth), Senior PM calibration (`target MAE <= ±1.0 pt`), 3 self-prep dogfood runs, and willingness-to-pay / weekly-retention interviews.
- **Target Metrics:** Session Completion Rate, Flagged-Feedback Rate (`< 5%`), and `P0_Blocker` Eval Pass Rate in [EVALUATION_SHEET.csv](./EVALUATION_SHEET.csv).
