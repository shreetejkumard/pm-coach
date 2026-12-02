import fs from "fs";
import path from "path";

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(field.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      field = "";
      i++;
    } else if (ch === "\n") {
      row.push(field.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length || row.length) {
    row.push(field.trim());
    if (row.some(Boolean)) rows.push(row);
  }
  if (rows.length < 2) return [];
  const headers = rows[0];
  return rows.slice(1).map((vals) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = vals[idx] || "";
    });
    return obj;
  });
}

export function loadEvalDataset() {
  try {
    const csvPath = path.join(process.cwd(), "EVALUATION_SHEET.csv");
    const csvText = fs.readFileSync(csvPath, "utf-8");
    const allRows = parseCsv(csvText);
    const llmRules = allRows.filter(
      (r) =>
        r.Test_ID &&
        !r.Test_ID.startsWith("USER-") &&
        !r.Test_ID.startsWith("GUARD-") &&
        r["Pass_Criteria_(Good_AI_Output)"]
    );
    return { allRows, llmRules };
  } catch {
    return { allRows: [], llmRules: [] };
  }
}

export function getEvalStatus() {
  const { allRows, llmRules } = loadEvalDataset();
  return {
    totalRows: allRows.length,
    llmAnchors: llmRules.length,
    statusText: allRows.length
      ? `Live Eval-RAG Active: ${allRows.length} total rows (${llmRules.length} LLM calibration anchors) loaded server-side from EVALUATION_SHEET.csv.`
      : "EVALUATION_SHEET.csv not found."
  };
}

export function selectEvalAnchors(activeRound, company, stages = []) {
  const { llmRules } = loadEvalDataset();
  const roundTerms = String(activeRound || "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2);
  const companyLower = String(company || "").toLowerCase();

  const scored = llmRules
    .filter((r) => !stages.length || stages.includes(r.Stage_in_User_Flow))
    .map((r) => {
      let score = 0;
      const hay = `${r["Role_&_Theme"]} ${r.Company_Context} ${r["Pass_Criteria_(Good_AI_Output)"]}`.toLowerCase();
      roundTerms.forEach((term) => {
        if (hay.includes(term)) score += 4;
      });
      if (companyLower && hay.includes(companyLower)) score += 3;
      if (["RUB-01", "RUB-03", "RUB-04", "CLAR-03"].includes(r.Test_ID)) score += 5;
      return { r, score };
    });

  scored.sort((a, b) => b.score - a.score);
  return scored
    .slice(0, 6)
    .map(
      ({ r }) =>
        `[${r.Test_ID} | ${r["Role_&_Theme"]}] GOOD: ${r["Pass_Criteria_(Good_AI_Output)"]} | AVOID: ${r["Failure_Mode_(Bad_AI_Output)"]}`
    )
    .join("\n");
}
