import { GoogleGenAI, type Schema } from "@google/genai";
import type { z } from "zod";
import type { ApiErrorPayload } from "@/types/swarmitra";

const PLACEHOLDER_API_KEYS = new Set([
  "",
  "your_gemini_api_key",
  "your_api_key_here",
  "changeme",
]);

const PLACEHOLDER_MODELS = new Set([
  "",
  "your_supported_gemini_model",
  "your_gemini_model",
  "changeme",
]);

export interface GeminiRuntimeConfig {
  configured: boolean;
  apiKey?: string;
  model?: string;
}

export function getGeminiRuntimeConfig(): GeminiRuntimeConfig {
  const apiKey = (process.env.LLM_API_KEY ?? "").trim();
  const model = (process.env.LLM_MODEL ?? "").trim();

  if (
    !apiKey ||
    PLACEHOLDER_API_KEYS.has(apiKey.toLowerCase()) ||
    !model ||
    PLACEHOLDER_MODELS.has(model.toLowerCase())
  ) {
    return { configured: false };
  }

  return {
    configured: true,
    apiKey,
    model,
  };
}

function stripMarkdownJsonFence(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

function mapGeminiError(err: unknown): {
  status: number;
  payload: ApiErrorPayload;
} {
  const message =
    err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();

  if (
    message.includes("api_key_invalid") ||
    message.includes("api key not valid") ||
    message.includes("unauthorized") ||
    message.includes("permission_denied") ||
    message.includes("401") ||
    message.includes("403")
  ) {
    return {
      status: 502,
      payload: {
        error:
          "The configured Gemini API key was rejected. Please verify LLM_API_KEY.",
        code: "AI_AUTH_ERROR",
        retryable: false,
      },
    };
  }

  if (
    message.includes("resource_exhausted") ||
    message.includes("quota") ||
    message.includes("rate limit") ||
    message.includes("429")
  ) {
    return {
      status: 429,
      payload: {
        error:
          "The Gemini API rate limit was reached. Please wait briefly and try again.",
        code: "AI_RATE_LIMITED",
        retryable: true,
      },
    };
  }

  if (
    message.includes("not found") ||
    message.includes("unsupported") ||
    message.includes("404")
  ) {
    return {
      status: 502,
      payload: {
        error:
          "The configured LLM_MODEL is unavailable or unsupported. Please check your model name.",
        code: "AI_MODEL_ERROR",
        retryable: false,
      },
    };
  }

  if (message.includes("abort") || message.includes("timeout")) {
    return {
      status: 504,
      payload: {
        error: "The AI request timed out. Please try again.",
        code: "AI_UNAVAILABLE",
        retryable: true,
      },
    };
  }

  return {
    status: 502,
    payload: {
      error: "Unable to communicate with the Gemini service right now.",
      code: "AI_UNAVAILABLE",
      retryable: true,
    },
  };
}

export type StructuredCallResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; payload: ApiErrorPayload };

export async function generateStructuredJson<T>(options: {
  routeName: string;
  systemInstruction: string;
  userPrompt: string;
  responseSchema: Schema;
  zodSchema: z.ZodType<T>;
  temperature?: number;
}): Promise<StructuredCallResult<T>> {
  const config = getGeminiRuntimeConfig();
  if (!config.configured || !config.apiKey || !config.model) {
    return {
      ok: false,
      status: 503,
      payload: {
        error:
          "AI service is not configured. Please set LLM_API_KEY and LLM_MODEL on the server.",
        code: "AI_NOT_CONFIGURED",
        retryable: false,
      },
    };
  }

  const ai = new GoogleGenAI({ apiKey: config.apiKey, apiVersion: "v1beta" });

  let rawText: string | undefined;
  try {
    const response = await ai.models.generateContent({
      model: config.model,
      contents: options.userPrompt,
      config: {
        systemInstruction: options.systemInstruction,
        responseMimeType: "application/json",
        responseSchema: options.responseSchema,
        temperature: options.temperature ?? 0.1,
        abortSignal: AbortSignal.timeout(60_000),
      },
    });
    rawText = response.text;
  } catch (err) {
    // Log only route and error classification—never log user content or credentials
    console.error(`[${options.routeName}] Gemini API call failed.`);
    return { ok: false, ...mapGeminiError(err) };
  }

  if (!rawText || !rawText.trim()) {
    console.error(`[${options.routeName}] Gemini returned an empty response.`);
    return {
      ok: false,
      status: 502,
      payload: {
        error: "The AI returned an empty response. Please try again.",
        code: "AI_INVALID_RESPONSE",
        retryable: true,
      },
    };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(stripMarkdownJsonFence(rawText));
  } catch {
    console.error(`[${options.routeName}] Gemini returned non-JSON output.`);
    return {
      ok: false,
      status: 502,
      payload: {
        error:
          "The AI response could not be parsed cleanly. Please try again.",
        code: "AI_INVALID_RESPONSE",
        retryable: true,
      },
    };
  }

  const validated = options.zodSchema.safeParse(parsedJson);
  if (!validated.success) {
    console.error(
      `[${options.routeName}] Gemini output failed schema validation.`
    );
    return {
      ok: false,
      status: 502,
      payload: {
        error:
          "The AI response did not match the expected structure. Please try again.",
        code: "AI_INVALID_RESPONSE",
        retryable: true,
      },
    };
  }

  return { ok: true, data: validated.data };
}
