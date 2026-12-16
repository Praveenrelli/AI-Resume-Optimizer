import OpenAI from "openai";

const buildProviderConfigs = () => {
  const preferred = (process.env.AI_PROVIDER || "nvidia").toLowerCase();
  const nvidiaKey = process.env.NVIDIA_API_KEY?.trim();
  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  const configs = {
    nvidia: nvidiaKey
      ? {
          provider: "nvidia",
          model: process.env.NVIDIA_MODEL || "meta/llama-3.3-70b-instruct",
          client: new OpenAI({
            apiKey: nvidiaKey,
            baseURL: process.env.NVIDIA_BASE_URL || "https://integrate.api.nvidia.com/v1",
            timeout: 90000,
            maxRetries: 1,
          }),
        }
      : null,
    openai: openAiKey
      ? {
          provider: "openai",
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          client: new OpenAI({
            apiKey: openAiKey,
            ...(process.env.OPENAI_BASE_URL ? { baseURL: process.env.OPENAI_BASE_URL.trim() } : {}),
            timeout: 90000,
            maxRetries: 1,
          }),
        }
      : null,
    gemini: geminiKey
      ? {
          provider: "gemini",
          model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
          client: new OpenAI({
            apiKey: geminiKey,
            baseURL: process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta/openai/",
            timeout: 90000,
            maxRetries: 1,
          }),
        }
      : null,
  };

  const order = [preferred, "nvidia", "openai", "gemini"].filter(
    (name, idx, arr) => arr.indexOf(name) === idx
  );

  return order.map((name) => configs[name]).filter(Boolean);
};

export const getAIClient = () => {
  const clients = buildProviderConfigs();
  if (clients.length > 0) {
    return clients[0];
  }
  throw new Error(
    "No AI API keys configured. Please add NVIDIA_API_KEY, OPENAI_API_KEY, or GEMINI_API_KEY to your .env file."
  );
};

export const parseAIJsonResponse = (rawContent) => {
  if (!rawContent || typeof rawContent !== "string") {
    throw new Error("AI returned empty response");
  }

  // 1. Strip markdown json blocks
  const cleaned = rawContent
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  // 2. Direct JSON parse
  try {
    return JSON.parse(cleaned);
  } catch (err) {
    // 3. Fallback: extract first outer JSON block
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch (innerErr) {
        throw new Error(`AI returned malformed JSON: ${innerErr.message}`);
      }
    }
    throw new Error(`Failed to parse AI JSON response: ${err.message}`);
  }
};

/**
 * Calls configured AI providers in priority order and returns parsed JSON.
 * Retries without response_format if a provider rejects json_object mode,
 * and falls through to secondary configured providers on failure.
 */
export const callAIJson = async ({ systemPrompt, userPrompt, temperature = 0.1 }) => {
  const providers = buildProviderConfigs();
  if (providers.length === 0) {
    throw new Error(
      "No AI API keys configured. Please add NVIDIA_API_KEY, OPENAI_API_KEY, or GEMINI_API_KEY to your .env file."
    );
  }

  const errors = [];

  for (const { client, model, provider } of providers) {
    const messages = [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ];

    try {
      let response;
      try {
        response = await client.chat.completions.create({
          model,
          messages,
          response_format: { type: "json_object" },
          temperature,
        });
      } catch (err) {
        if (err?.status === 400 && /response_format|json_object/i.test(err.message || "")) {
          response = await client.chat.completions.create({
            model,
            messages,
            temperature,
          });
        } else {
          throw err;
        }
      }

      const content = response.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error("AI returned empty response");
      }
      return parseAIJsonResponse(content);
    } catch (err) {
      errors.push(`${provider} (${model}): ${err.message}`);
    }
  }

  throw new Error(errors.join(" | "));
};
