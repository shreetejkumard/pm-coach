const DEFAULT_MODELS = {
  gemini: "gemini-2.5-flash",
  groq: "llama-3.3-70b-versatile",
  openai: "gpt-4o-mini",
  claude: "claude-3-5-haiku-latest"
};

export function resolveAiCredentials({ provider, apiKey, model }) {
  const resolvedProvider = provider || process.env.AI_PROVIDER || "gemini";
  const envMap = {
    gemini: process.env.GEMINI_API_KEY,
    groq: process.env.GROQ_API_KEY,
    openai: process.env.OPENAI_API_KEY,
    claude: process.env.ANTHROPIC_API_KEY
  };
  const resolvedKey = (apiKey || envMap[resolvedProvider] || "").trim();
  const resolvedModel = model || DEFAULT_MODELS[resolvedProvider] || "gemini-2.5-flash";

  return {
    provider: resolvedProvider,
    apiKey: resolvedKey,
    model: resolvedModel
  };
}

export async function callAiJson(prompt, credentials) {
  const { provider, apiKey, model } = resolveAiCredentials(credentials);
  if (!apiKey) {
    throw new Error("NO_API_KEY");
  }

  if (provider === "groq") {
    return await callOpenAiCompatibleJson(
      "https://api.groq.com/openai/v1/chat/completions",
      prompt,
      apiKey,
      model
    );
  }
  if (provider === "openai") {
    return await callOpenAiCompatibleJson(
      "https://api.openai.com/v1/chat/completions",
      prompt,
      apiKey,
      model
    );
  }
  if (provider === "claude") {
    return await callClaudeJson(prompt, apiKey, model);
  }
  return await callGeminiJson(prompt, apiKey, model);
}

function extractJsonObject(text) {
  const match = String(text || "").match(/\{[\s\S]*\}/);
  if (!match) throw new Error("INVALID_AI_JSON");
  return JSON.parse(match[0]);
}

async function callGeminiJson(prompt, apiKey, model) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: "application/json"
      }
    })
  });

  if (!res.ok) throw new Error(`GEMINI_API_ERROR_${res.status}`);
  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error("EMPTY_GEMINI_RESPONSE");
  return extractJsonObject(rawText);
}

async function callOpenAiCompatibleJson(endpoint, prompt, apiKey, model) {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      messages: [{ role: "user", content: prompt }]
    })
  });

  if (!res.ok) throw new Error(`AI_API_ERROR_${res.status}`);
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("EMPTY_AI_RESPONSE");
  return extractJsonObject(text);
}

async function callClaudeJson(prompt, apiKey, model) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model,
      max_tokens: 2048,
      temperature: 0.4,
      messages: [{ role: "user", content: prompt }]
    })
  });

  if (!res.ok) throw new Error(`CLAUDE_API_ERROR_${res.status}`);
  const data = await res.json();
  const text = data?.content?.[0]?.text;
  if (!text) throw new Error("EMPTY_CLAUDE_RESPONSE");
  return extractJsonObject(text);
}

export function normalizeAndVerifyEvaluation(ev) {
  const requiredDims = ["Relevance", "Structure", "Specificity", "Business Impact", "Clarity"];
  const rawDims = Array.isArray(ev?.dimensions) ? ev.dimensions : [];
  const dimensions = requiredDims.map((name) => {
    const found = rawDims.find((d) => String(d.name).toLowerCase() === name.toLowerCase());
    const clampedScore = Math.max(1, Math.min(10, Math.round(Number(found?.score) || 5)));
    return {
      name,
      score: clampedScore,
      note: found?.note || "No specific note returned by model."
    };
  });

  // Score Consistency Guardrail: compute overallScore directly from the 5 verified dimensions
  const computedAvg = dimensions.reduce((sum, d) => sum + d.score, 0) / dimensions.length;

  return {
    overallScore: Number(computedAvg.toFixed(1)),
    verdict: ev?.verdict || "Evaluation completed.",
    dimensions,
    strengths: Array.isArray(ev?.strengths) && ev.strengths.length ? ev.strengths : ["Completed interview session."],
    gaps: Array.isArray(ev?.gaps) && ev.gaps.length ? ev.gaps : ["No specific gaps returned by model."],
    betterVersion: ev?.betterVersion || "No rewrite returned by model."
  };
}
