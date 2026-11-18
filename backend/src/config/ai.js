import OpenAI from "openai";

export const getAIClient = () => {
  const provider = (process.env.AI_PROVIDER || "nvidia").toLowerCase();
  const nvidiaKey = process.env.NVIDIA_API_KEY;
  const openAiKey = process.env.OPENAI_API_KEY;

  if (provider === "nvidia" && nvidiaKey) {
    return {
      client: new OpenAI({
        apiKey: nvidiaKey,
        baseURL: process.env.NVIDIA_BASE_URL || "https://integrate.api.nvidia.com/v1",
        timeout: 90000,
        maxRetries: 2,
      }),
      model: process.env.NVIDIA_MODEL || "meta/llama-3.3-70b-instruct",
      provider: "nvidia",
    };
  }

  // Fallback to OpenAI if configured
  if (openAiKey) {
    return {
      client: new OpenAI({
        apiKey: openAiKey,
        timeout: 90000,
        maxRetries: 2,
      }),
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      provider: "openai",
    };
  }

  // Fallback to NVIDIA if key provided in generic env
  if (nvidiaKey) {
    return {
      client: new OpenAI({
        apiKey: nvidiaKey,
        baseURL: process.env.NVIDIA_BASE_URL || "https://integrate.api.nvidia.com/v1",
        timeout: 90000,
        maxRetries: 2,
      }),
      model: process.env.NVIDIA_MODEL || "meta/llama-3.3-70b-instruct",
      provider: "nvidia",
    };
  }

  throw new Error("No AI API keys configured. Please add NVIDIA_API_KEY or OPENAI_API_KEY to your .env file.");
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
