export function resolveAiCredentials({ provider, apiKey, model }) {
  const resolvedProvider = provider || process.env.AI_PROVIDER || "gemini";
  const envKey =
    resolvedProvider === "openrouter"
      ? process.env.OPENROUTER_API_KEY
      : process.env.GEMINI_API_KEY;
  const resolvedKey = (apiKey || envKey || "").trim();
  const resolvedModel =
    model ||
    (resolvedProvider === "openrouter" ? "openrouter/free" : "gemini-2.5-flash");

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

  if (provider === "openrouter") {
    return await callOpenRouterJson(prompt, apiKey, model);
  }
  return await callGeminiJson(prompt, apiKey, model);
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
  return JSON.parse(rawText);
}

async function callOpenRouterJson(prompt, apiKey, preferredModel) {
  const modelsToTry = [
    preferredModel,
    "openrouter/free",
    "meta-llama/llama-3.3-70b-instruct:free",
    "google/gemini-2.0-flash-exp:free"
  ].filter((m, idx, arr) => m && arr.indexOf(m) === idx);

  for (const model of modelsToTry) {
    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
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
      if (!res.ok) continue;
      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content || "";
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    } catch {
      // Try next free model
    }
  }
  throw new Error("OPENROUTER_ALL_FAILED");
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
