/**
 * Server-side Groq AI API client for NutriHer (free-tier friendly, OpenAI-compatible).
 * NEVER import this file in client components — GROQ_API_KEY must stay server-only.
 */

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_TEXT_MODEL = "llama-3.3-70b-versatile";
const DEFAULT_VISION_MODEL = "meta-llama/llama-4-scout-17b-16e-instruct";
const REQUEST_TIMEOUT_MS = 20000;

function getGroqApiKey(): string {
  return process.env.GROQ_API_KEY?.trim() ?? "";
}

export function isGrokConfigured(): boolean {
  const key = getGroqApiKey();
  if (!key) return false;
  if (key.includes("your-api-key") || key.includes("<")) return false;
  return key.length >= 12;
}

interface GrokResult {
  ok: boolean;
  text: string;
  provider: "grok" | "fallback";
  error?: string;
}

async function callGrokChat(
  messages: unknown[],
  model: string,
  maxTokens = 700
): Promise<GrokResult> {
  if (!isGrokConfigured()) {
    return {
      ok: false,
      text: "",
      provider: "fallback",
      error: "GROQ_API_KEY is not configured yet.",
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getGroqApiKey()}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.5,
        max_tokens: maxTokens,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        text: "",
        provider: "fallback",
        error: `AI provider returned HTTP ${response.status}.`,
      };
    }

    const json = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const text = json.choices?.[0]?.message?.content?.trim() ?? "";
    if (!text) {
      return {
        ok: false,
        text: "",
        provider: "fallback",
        error: "AI provider returned an empty response.",
      };
    }

    return { ok: true, text, provider: "grok" };
  } catch (error) {
    const isAbort = error instanceof Error && error.name === "AbortError";
    return {
      ok: false,
      text: "",
      provider: "fallback",
      error: isAbort
        ? "AI request timed out."
        : "AI service temporarily unreachable.",
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function askGrokNutritionText(
  systemPrompt: string,
  userPrompt: string
): Promise<GrokResult> {
  const model = process.env.GROQ_MODEL?.trim() || DEFAULT_TEXT_MODEL;
  return callGrokChat(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    model
  );
}

export async function analyzeFoodImageWithGrok(
  dataUrl: string,
  userNote: string
): Promise<GrokResult> {
  const model = process.env.GROQ_VISION_MODEL?.trim() || DEFAULT_VISION_MODEL;
  const systemPrompt =
    "You are a gentle educational nutrition assistant inside WellHer. Identify visible foods in the meal photograph, estimate approximate portion sizes and rough calories/protein/carbs/fat/fiber ranges as JSON ONLY (no markdown fences) with keys: items (array of {name, portion, calories, proteinG, carbsG, fatG, fiberG}), confidenceNote (string), disclaimer (string). Never give medical diagnoses.";

  return callGrokChat(
    [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: userNote
              ? `Identify the food in this meal photo. Context: ${userNote}`
              : "Identify the food in this meal photo and estimate approximate nutrition values.",
          },
          {
            type: "image_url",
            image_url: { url: dataUrl },
          },
        ],
      },
    ],
    model,
    800
  );
}
