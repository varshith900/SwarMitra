import { z } from "zod";
import { ChatReplySchema, LanguageCodeSchema } from "@/types/swarmitra";
import {
  errorJson,
  jsonNoStore,
  readBoundedJsonBody,
} from "@/lib/server/api-helpers";
import { generateStructuredJson } from "@/lib/server/gemini";
import {
  buildFollowUpChatSystemInstruction,
  CHAT_RESPONSE_SCHEMA,
} from "@/lib/server/prompts";

const ChatHistoryItemSchema = z.object({
  role: z.enum(["user", "assistant"]),
  text: z.string().trim().min(1).max(3000),
});

const ChatRequestSchema = z.object({
  language: LanguageCodeSchema,
  confirmedTranscript: z.string().trim().min(1).max(8000),
  guidanceSummary: z
    .object({
      identifiedProblem: z.string().max(1500),
      relevantOffice: z.string().max(600),
      categoryLabel: z.string().max(200),
    })
    .optional(),
  history: z.array(ChatHistoryItemSchema).max(24).default([]),
  message: z
    .string()
    .trim()
    .min(1, "Please ask a question or type a message.")
    .max(2000, "Follow-up question is too long."),
});

export async function POST(request: Request) {
  const parsedBody = await readBoundedJsonBody(request);
  if (!parsedBody.ok) {
    return errorJson(parsedBody.status, parsedBody.payload);
  }

  const validation = ChatRequestSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return errorJson(400, {
      error: validation.error.issues[0]?.message ?? "Invalid chat request.",
      code: "VALIDATION_ERROR",
      retryable: false,
    });
  }

  const {
    language,
    confirmedTranscript,
    guidanceSummary,
    history,
    message,
  } = validation.data;

  const contextParts = [
    `User selected language: ${language}`,
    `Confirmed citizen complaint:\n"""${confirmedTranscript}"""`,
  ];

  if (guidanceSummary) {
    contextParts.push(
      `Initial guidance summary:\nCategory: ${guidanceSummary.categoryLabel}\nProblem: ${guidanceSummary.identifiedProblem}\nRelevant Office: ${guidanceSummary.relevantOffice}`
    );
  }

  if (history.length > 0) {
    const formattedHistory = history
      .map((item) =>
        `${item.role === "user" ? "Citizen" : "SwarMitra"}: ${item.text}`
      )
      .join("\n");
    contextParts.push(`Previous conversation:\n${formattedHistory}`);
  }

  contextParts.push(`Latest citizen question:\n"""${message}"""`);

  const aiResult = await generateStructuredJson({
    routeName: "POST /api/chat",
    systemInstruction: buildFollowUpChatSystemInstruction(language),
    userPrompt: contextParts.join("\n\n"),
    responseSchema: CHAT_RESPONSE_SCHEMA,
    zodSchema: ChatReplySchema,
    temperature: 0.2,
  });

  if (!aiResult.ok) {
    return errorJson(aiResult.status, aiResult.payload);
  }

  return jsonNoStore(aiResult.data);
}
