import { z } from "zod";
import {
  EditLetterResponseSchema,
  LanguageCodeSchema,
  LetterDraftSchema,
} from "@/types/swarmitra";
import {
  errorJson,
  jsonNoStore,
  readBoundedJsonBody,
} from "@/lib/server/api-helpers";
import { generateStructuredJson } from "@/lib/server/gemini";
import {
  buildEditSystemInstruction,
  EDIT_RESPONSE_SCHEMA,
} from "@/lib/server/prompts";

const VoiceCommandEditSchema = z.object({
  mode: z.literal("voice_command"),
  language: LanguageCodeSchema,
  confirmedTranscript: z.string().trim().min(1).max(8000),
  currentLetter: LetterDraftSchema,
  instruction: z
    .string()
    .trim()
    .min(2, "Please provide an editing instruction.")
    .max(600, "Editing instruction is too long."),
  confirmFactualChange: z.boolean().optional().default(false),
});

const FillMissingFieldSchema = z.object({
  mode: z.literal("fill_missing_field"),
  language: LanguageCodeSchema,
  confirmedTranscript: z.string().trim().min(1).max(8000),
  currentLetter: LetterDraftSchema,
  fieldLabel: z.string().trim().min(1).max(120),
  fieldValue: z.string().trim().min(1).max(500),
});

const EditRequestSchema = z.discriminatedUnion("mode", [
  VoiceCommandEditSchema,
  FillMissingFieldSchema,
]);

export async function POST(request: Request) {
  const parsedBody = await readBoundedJsonBody(request);
  if (!parsedBody.ok) {
    return errorJson(parsedBody.status, parsedBody.payload);
  }

  const validation = EditRequestSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    const firstIssue = validation.error.issues[0];
    return errorJson(400, {
      error: firstIssue?.message ?? "Invalid letter edit request.",
      code: "VALIDATION_ERROR",
      retryable: false,
    });
  }

  const payload = validation.data;

  const userPrompt =
    payload.mode === "voice_command"
      ? [
          `Mode: voice_command`,
          `confirmFactualChange: ${payload.confirmFactualChange ? "true" : "false"}`,
          `Confirmed citizen facts (reference only, never invent details beyond this or the user's explicit instruction):\n"""${payload.confirmedTranscript}"""`,
          `Current letter JSON:\n${JSON.stringify(payload.currentLetter)}`,
          `User editing instruction:\n"""${payload.instruction}"""`,
        ].join("\n\n")
      : [
          `Mode: fill_missing_field`,
          `Confirmed citizen facts:\n"""${payload.confirmedTranscript}"""`,
          `Current letter JSON:\n${JSON.stringify(payload.currentLetter)}`,
          `User-confirmed missing field to insert:\nField: ${payload.fieldLabel}\nValue: ${payload.fieldValue}`,
          `Update ONLY the relevant placeholder or section for "${payload.fieldLabel}" using "${payload.fieldValue}" and remove it from missingFields without changing unrelated content.`,
        ].join("\n\n");

  const aiResult = await generateStructuredJson({
    routeName: "POST /api/edit",
    systemInstruction: buildEditSystemInstruction(payload.language),
    userPrompt,
    responseSchema: EDIT_RESPONSE_SCHEMA,
    zodSchema: EditLetterResponseSchema,
    temperature: 0.1,
  });

  if (!aiResult.ok) {
    return errorJson(aiResult.status, aiResult.payload);
  }

  return jsonNoStore(aiResult.data);
}
