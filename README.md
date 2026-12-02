# PM Coach AI — 100% Free ($0) Setup & Deployment Guide

## Files in This Project
- `index.html` — App UI (Setup, Live Mock Interview, Voice Mode, Settings & Evals modals)
- `styles.css` — Responsive dark-mode SaaS styling
- `app.js` — Client-side PDF parsing (`pdf.js`), Gemini Free Tier integration, Zero-Key Demo Mode fallback, Web Speech Voice Mode, Guardrails & Flagging
- `EVALUATION_SHEET.csv` — Import into Google Sheets for your Eval Sheet deliverable
- `NOTION_PORTFOLIO_TEMPLATE.md` — Copy-paste into Notion for your portfolio evidence page

---

## Step 1: Test Locally ($0, No Node/Python Needed)
1. Double-click `index.html` to open it in **Chrome** or **Edge** (Chrome/Edge is recommended for Voice Mode).
2. Click **Load Sample PM Profile** -> **Start Mock Interview** to test **Demo Mode** immediately.
3. *(Optional for Live AI)* Get a free Gemini API key from **Google AI Studio** (`https://aistudio.google.com/app/apikey`), click **API Key & Settings** in the app, and paste it.

## Step 2: Deploy Live for Free ($0)
Choose either option so recruiters can click your live demo:
- **Option A — Netlify Drop (30 seconds, no Git required):**
  1. Go to `https://app.netlify.com/drop`
  2. Drag and drop this entire folder (`d:\New folder`).
  3. Copy your live `https://...netlify.app` URL!
- **Option B — GitHub Pages (Free):**
  1. Create a public GitHub repo and upload `index.html`, `styles.css`, and `app.js`.
  2. Go to **Settings -> Pages -> Deploy from branch (`main`)**.

## Step 3: Complete Your 4 Portfolio Deliverables
1. **Working Demo:** Your live Netlify/GitHub Pages URL (works even without an API key thanks to Demo Mode!).
2. **Evaluation Sheet:** Upload `EVALUATION_SHEET.csv` to Google Sheets.
3. **5 Real User Tests:** Share your live link with 5 PM job seekers (LinkedIn/Discord/WhatsApp PM groups), have them run 1 mock interview each, and log their feedback in the Google Sheet.
4. **Loom Video (3–5 mins):** Record yourself running a Voice Mode PM mock interview, showing the follow-up question, the 5-dimension eval, the 15-word guardrail, and your Eval Sheet.
