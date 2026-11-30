import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { LanguageCodeSchema } from "@/types/swarmitra";
import { errorJson, readBoundedJsonBody } from "@/lib/server/api-helpers";
import { parsePcmMimeType, pcmToWavBuffer } from "@/lib/server/audio";
import { getGeminiRuntimeConfig } from "@/lib/server/gemini";

const DEFAULT_TTS_MODEL = "gemini-2.5-flash-preview-tts";

const TtsRequestSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Text to read aloud cannot be empty.")
    .max(2500, "Audio chunk is too long."),
  language: LanguageCodeSchema,
});

const VOICE_BY_LANGUAGE = {
  "te-IN": "Kore",
  "hi-IN": "Kore",
  "ta-IN": "Kore",
  "en-IN": "Aoede",
} as const;

export async function POST(request: Request) {
  const parsedBody = await readBoundedJsonBody(request);
  if (!parsedBody.ok) {
    return errorJson(parsedBody.status, parsedBody.payload);
  }

  const validation = TtsRequestSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return errorJson(400, {
      error: validation.error.issues[0]?.message ?? "Invalid TTS request.",
      code: "VALIDATION_ERROR",
      retryable: false,
    });
  }

  const config = getGeminiRuntimeConfig();
  if (!config.configured || !config.apiKey) {
    return errorJson(503, {
      error:
        "AI voice service is not configured. Please set LLM_API_KEY on the server.",
      code: "AI_NOT_CONFIGURED",
      retryable: false,
    });
  }

  const { text, language } = validation.data;
  const ttsModel = (process.env.LLM_TTS_MODEL ?? "").trim() || DEFAULT_TTS_MODEL;
  const voiceName = VOICE_BY_LANGUAGE[language] ?? "Kore";

  const ai = new GoogleGenAI({ apiKey: config.apiKey, apiVersion: "v1beta" });

  try {
    const response = await ai.models.generateContent({
      model: ttsModel,
      contents: `Read aloud the following transcript word for word without adding, answering, or omitting anything:\n\n${text}`,
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName,
            },
          },
        },
        abortSignal: AbortSignal.timeout(45_000),
      },
    });

    const parts = response.candidates?.[0]?.content?.parts ?? [];
    const audioPart = parts.find((p) => p.inlineData?.data);
    const inlineData = audioPart?.inlineData;

    if (!inlineData?.data) {
      console.error("[POST /api/tts] Gemini returned no audio data.");
      return errorJson(502, {
        error: "Voice synthesis did not return audio. Please try again.",
        code: "AI_INVALID_RESPONSE",
        retryable: true,
      });
    }

    const rawBytes = Buffer.from(inlineData.data, "base64");
    const mimeType = inlineData.mimeType ?? "audio/L16;codec=pcm;rate=24000";

    const isRawPcm =
      mimeType.toLowerCase().includes("audio/l16") ||
      mimeType.toLowerCase().includes("pcm");

    const audioPayload = isRawPcm
      ? pcmToWavBuffer(rawBytes, parsePcmMimeType(mimeType))
      : rawBytes;
    const responseMime = isRawPcm ? "audio/wav" : mimeType;

    return new Response(new Uint8Array(audioPayload), {
      status: 200,
      headers: {
        "Content-Type": responseMime,
        "Content-Length": String(audioPayload.length),
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (err) {
    console.error("[POST /api/tts] Voice synthesis call failed.");
    const msg = err instanceof Error ? err.message.toLowerCase() : "";
    if (msg.includes("quota") || msg.includes("429")) {
      return errorJson(429, {
        error: "Voice service is temporarily busy. Please try again shortly.",
        code: "AI_RATE_LIMITED",
        retryable: true,
      });
    }
    return errorJson(502, {
      error: "Unable to generate speech audio right now. Please try again.",
      code: "AI_UNAVAILABLE",
      retryable: true,
    });
  }
}
