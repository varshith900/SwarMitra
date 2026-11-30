import { z } from "zod";
import {
  GuidanceResponseSchema,
  LanguageCodeSchema,
} from "@/types/swarmitra";
import {
  errorJson,
  filterTrustedOfficialLinks,
  jsonNoStore,
  readBoundedJsonBody,
} from "@/lib/server/api-helpers";
import { generateStructuredJson } from "@/lib/server/gemini";
import {
  buildGuideSystemInstruction,
  GUIDE_RESPONSE_SCHEMA,
} from "@/lib/server/prompts";

const GuideRequestSchema = z.object({
  transcript: z
    .string()
    .trim()
    .min(5, "Please provide a clearer description of your problem.")
    .max(8000, "Description is too long."),
  language: LanguageCodeSchema,
  confirmed: z.literal(true, {
    error: "Please confirm your transcript before requesting issue guidance.",
  }),
});

export async function POST(request: Request) {
  const parsedBody = await readBoundedJsonBody(request);
  if (!parsedBody.ok) {
    return errorJson(parsedBody.status, parsedBody.payload);
  }

  const validation = GuideRequestSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    const firstIssue = validation.error.issues[0];
    const isUnconfirmed = firstIssue?.path.includes("confirmed");
    return errorJson(400, {
      error: firstIssue?.message ?? "Invalid guidance request.",
      code: isUnconfirmed ? "UNCONFIRMED_TRANSCRIPT" : "VALIDATION_ERROR",
      retryable: false,
    });
  }

  const { transcript, language } = validation.data;

  const userPrompt = [
    `Selected user language: ${language}`,
    "Confirmed citizen problem description:",
    `"""${transcript}"""`,
    "Classify the problem and provide safe, structured guidance following all instructions.",
  ].join("\n\n");

  const aiResult = await generateStructuredJson({
    routeName: "POST /api/guide",
    systemInstruction: buildGuideSystemInstruction(language),
    userPrompt,
    responseSchema: GUIDE_RESPONSE_SCHEMA,
    zodSchema: GuidanceResponseSchema,
    temperature: 0.1,
  });

  if (!aiResult.ok) {
    return errorJson(aiResult.status, aiResult.payload);
  }

  const sanitized = {
    ...aiResult.data,
    officialLinks: filterTrustedOfficialLinks(aiResult.data.officialLinks),
  };

  return jsonNoStore(sanitized);
}
