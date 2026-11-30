import { z } from "zod";
import {
  ISSUE_CATEGORIES,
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
  buildDraftSystemInstruction,
  DRAFT_RESPONSE_SCHEMA,
} from "@/lib/server/prompts";

const DraftRequestSchema = z.object({
  transcript: z
    .string()
    .trim()
    .min(5, "Please provide your confirmed problem description.")
    .max(8000, "Description is too long."),
  language: LanguageCodeSchema,
  confirmed: z.literal(true, {
    error: "Never send an unconfirmed transcript to generate a formal letter.",
  }),
  guidanceSummary: z
    .object({
      category: z.enum(ISSUE_CATEGORIES),
      identifiedProblem: z.string().max(600),
      relevantOffice: z.string().max(300),
    })
    .optional(),
  additionalFacts: z
    .record(z.string().max(120), z.string().max(400))
    .optional(),
  followUpNotes: z.array(z.string().max(1000)).max(20).optional(),
});

export async function POST(request: Request) {
  const parsedBody = await readBoundedJsonBody(request);
  if (!parsedBody.ok) {
    return errorJson(parsedBody.status, parsedBody.payload);
  }

  const validation = DraftRequestSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    const firstIssue = validation.error.issues[0];
    const isUnconfirmed = firstIssue?.path.includes("confirmed");
    return errorJson(400, {
      error: firstIssue?.message ?? "Invalid letter draft request.",
      code: isUnconfirmed ? "UNCONFIRMED_TRANSCRIPT" : "VALIDATION_ERROR",
      retryable: false,
    });
  }

  const {
    transcript,
    language,
    guidanceSummary,
    additionalFacts,
    followUpNotes,
  } = validation.data;

  const extraFactsEntries = additionalFacts
    ? Object.entries(additionalFacts).filter(([, v]) => v.trim().length > 0)
    : [];

  const userPromptParts = [
    `Target letter language: ${language}`,
    `Confirmed citizen facts:\n"""${transcript}"""`,
  ];

  if (guidanceSummary) {
    userPromptParts.push(
      `Confirmed issue context (for selecting appropriate letter format and authority tone only — do NOT treat as personal facts):\nCategory: ${guidanceSummary.category}\nRelevant authority role: ${guidanceSummary.relevantOffice}`
    );
  }

  if (extraFactsEntries.length > 0) {
    const formattedFacts = extraFactsEntries
      .map(([k, v]) => `- ${k}: ${v}`)
      .join("\n");
    userPromptParts.push(`Additional user-confirmed facts:\n${formattedFacts}`);
  }

  if (followUpNotes && followUpNotes.length > 0) {
    userPromptParts.push(
      `Additional details shared by user during follow-up conversation (use ONLY facts stated by the user):\n${followUpNotes.map((n) => `- ${n}`).join("\n")}`
    );
  }

  userPromptParts.push(
    `Generate the formal letter JSON in ${language} using ONLY user-supplied facts and [Blank] for anything unknown.`
  );

  const aiResult = await generateStructuredJson({
    routeName: "POST /api/draft",
    systemInstruction: buildDraftSystemInstruction(language),
    userPrompt: userPromptParts.join("\n\n"),
    responseSchema: DRAFT_RESPONSE_SCHEMA,
    zodSchema: LetterDraftSchema,
    temperature: 0.1,
  });

  if (!aiResult.ok) {
    return errorJson(aiResult.status, aiResult.payload);
  }

  return jsonNoStore(aiResult.data);
}
