# PM Coach — Virtual Product Management Mock Interviewer

> A concise project summary (mini Notion evidence note) covering the user problem, product workflow, evaluation strategy, failure modes, guardrails, architecture, and coding style.

## Portfolio Evidence Links
- **Live Product (Vercel):** `https://pm-coach.vercel.app` *(replace with your exact Vercel URL)*
- **Evaluation & User-Testing Sheet:** [EVALUATION_SHEET.csv](./EVALUATION_SHEET.csv)
- **Loom Walkthrough:** `[Add 3–5 min Loom walkthrough link]`
- **Full Notion Evidence Page:** `[Add Notion page link]`

---

## 1. Real User Problem
- **Who it is for:** Product Management aspirants targeting **AI PM, APM, PM Intern, B2B/SaaS PM, Growth PM, and B2C PM** roles.
- **The pain:** Candidates preparing on their own rarely have experienced PM peers available to run realistic, company-calibrated mock interviews. Practicing in your head or with non-PM friends provides no objective signal on whether answers meet the PM hiring bar.
- **Manual workaround:** Expensive human mock coaches or static Q&A lists that never ask clarifying questions, never probe missing metrics, and never evaluate your specific answer.

---

## 2. Product Workflow (Input → Processing → Output → Human Review)
1. **Setup & Pre-Read (`#page-setup`):**
   - Candidate selects **Target PM Role**, **Interview Theme** (*Any, Product Sense, Product Strategy, Product Estimates, Metrics & Execution, RCA, Behavioral & Leadership, Company-Specific / Culture*), **Manual Scrollable Timer** (`0–180` mins), and optional **Voice Mode**.
   - Candidate pastes (unlimited length) or uploads PDF/TXT files for both **Resume** and **Target JD**.
   - On clicking **Start Mock Interview**, the system reads the full Resume, JD, Role, and Theme *before* entering the interview room so the interviewer opens immediately with a tailored, company-attributed question (`Asked at <Company>`).
2. **Interactive Mock Interview (`#page-interview`):**
   - Opens by asking: *"Before you dive into a solution, do you have any clarifying questions?"*
   - Conducts a multi-turn chat: answers Scope/Goal/Constraint clarifying questions without leaking solutions, then probes the candidate's structured response with targeted follow-ups (metrics, trade-offs, bottlenecks, root-cause isolation, or AI failure modes).
3. **Rubric Evaluation & Rewrite (`Interview is Completed`):**
   - Scores the full chat transcript across **5 PM Dimensions** (*Relevance, Structure, Specificity, Business Impact, Clarity*).
   - Outputs evidence-grounded **Strengths**, **Gaps & Red Flags**, and an **Overall Perfect Answer** showing how the candidate's specific response can be delivered at a 10/10 Senior PM bar.
4. **Human Review:**
   - Candidates can **Flag Inaccurate Feedback** (persisted to a structured Failure Log) and **Export Chat & Feedback** as JSON.

---

## 3. Evals & Live Eval-RAG Calibration
- **Golden Eval & User-Testing Dataset:** [EVALUATION_SHEET.csv](./EVALUATION_SHEET.csv) contains **77 structured test cases** across 6 stages (`01_Setup_&_PreRead`, `02_Clarifying_Chat`, `03_FollowUp_Probing`, `04_Rubric_Calibration`, `05_Guardrails_&_UX`, `06_Real_User_Testing`).
- **Good vs. Bad AI Output Definition:**
  - *Bad:* Generic praise (*"Great answer! 8/10"*) without quoting the candidate or checking missing metrics/clarifying questions.
  - *Good:* Quotes exact phrases from the candidate's chat, differentiates scores across all 5 dimensions, and enforces round-specific PM standards (e.g., Supply-Side bottlenecks in Guesstimates, MECE System/External/Internal isolation in RCA, Positive/Negative hypotheses + Launch gates in Execution).
- **Live Eval-RAG (`loadLiveEvalCalibration` + `selectEvalAnchors`):** At runtime, the app fetches `EVALUATION_SHEET.csv`, filters out UI/user-log rows, ranks the top 6 calibration rules matching the active round and company, and injects them into both the interviewer chat and evaluator prompts. Updating `EVALUATION_SHEET.csv` on GitHub upgrades live grading behavior without modifying JavaScript.

---

## 4. Failure Modes, Guardrails & Fallbacks
| Failure Mode | Runtime Guardrail / Fallback |
| :--- | :--- |
| **Generic praise on empty/trivial answers** | Client-side **15-word minimum completion gate** (`120+` words recommended, no max limit). |
| **Hallucinated quotes or mismatched headline score** | Evidence-grounding prompt rule + deterministic `normalizeAndVerifyEvaluation()` recomputing `overallScore` as the exact mean of the 5 clamped (`1–10`) dimensions. |
| **Missing, invalid, or rate-limited API key** | Strict key check opens Settings before start; `try/catch` recovery preserves chat transcripts and re-enables controls; OpenRouter multi-model fallback retries across backup models. |
| **Confident-but-wrong AI feedback** | **Flag Inaccurate Feedback** logs `{ timestamp, company, role, round, question, overallScore }` to `localStorage` for review and conversion into new eval rows. |

---

## 5. Architecture & Coding Style
- **Zero-Build Static Frontend:** Pure **HTML5**, **CSS3** (warm editorial light theme using CSS custom properties), and modular **Vanilla ES6+ JavaScript** (`index.html`, `styles.css`, `app.js`).
- **Client-Side Privacy & Processing:**
  - PDF parsing runs locally in-browser via `pdf.js` (no file uploads to external servers).
  - Voice input/output uses the browser-native **Web Speech API** (`SpeechRecognition` & `speechSynthesis`).
  - API keys live either in browser `localStorage` or in a `.gitignore`-excluded local `config.js`.
- **Coding Style Principles:**
  - Centralized `state` and DOM element cache (`els`), shared file-upload and RFC-4180 CSV parser helpers, strict HTML escaping (`escapeHtml`) on rendered LLM text, and clean separation between UI rendering, prompt construction, and deterministic validation guardrails.

---

## 6. Real User Testing & Success Metrics
- **Validation Plan (`USER-01`–`USER-10`):** Test with **5 external PM aspirants** across APM, AI PM, PM Intern, B2B, and Growth roles, plus Senior PM score calibration (`target MAE <= ±1.0 pt`) and willingness-to-pay / weekly-use signals.
- **Core Metrics:**
  - **Session Completion Rate:** % of started interviews completed through final rubric evaluation.
  - **Flagged-Feedback Rate:** % of evaluations flagged as inaccurate or generic (target `< 5%`).
  - **Eval Pass Rate:** % of `P0_Blocker` cases passing in [EVALUATION_SHEET.csv](./EVALUATION_SHEET.csv).
