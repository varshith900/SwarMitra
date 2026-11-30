import { z } from "zod";

export const SUPPORTED_LANGUAGES = [
  "te-IN",
  "hi-IN",
  "ta-IN",
  "en-IN",
] as const;

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number];

export const LanguageCodeSchema = z.enum(SUPPORTED_LANGUAGES);

export type WorkflowStep =
  | "home"
  | "record"
  | "confirm"
  | "guidance"
  | "letter";

export const ISSUE_CATEGORIES = [
  "scholarship_delay",
  "scholarship_rejection",
  "bank_transaction",
  "bank_charges",
  "pension_delay",
  "pension_payment",
  "insurance_claim",
  "govt_service_delay",
  "rti_request",
  "other_administrative",
  "uncertain",
] as const;

export type IssueCategory = (typeof ISSUE_CATEGORIES)[number];

export const LETTER_FORMATS = [
  "bank_complaint",
  "scholarship_followup",
  "pension_complaint",
  "insurance_claim",
  "rti_application",
  "general_government_complaint",
] as const;

export type LetterFormat = (typeof LETTER_FORMATS)[number];

export const OfficialLinkSchema = z.object({
  label: z.string().min(1).max(240),
  url: z.string().url().max(500),
  verifiedNote: z.string().min(1).max(500),
});

export type OfficialLink = z.infer<typeof OfficialLinkSchema>;

export const GuidanceResponseSchema = z.object({
  isConfident: z.boolean(),
  clarificationQuestion: z.string().max(1000).optional().default(""),
  identifiedProblem: z.string().min(1).max(1500),
  category: z.enum(ISSUE_CATEGORIES),
  categoryLabel: z.string().min(1).max(200),
  relevantOffice: z.string().min(1).max(600),
  recommendedNextSteps: z.array(z.string().min(1).max(800)).min(1).max(12),
  requiredDocuments: z.array(z.string().min(1).max(500)).max(15).default([]),
  whatToExplain: z.array(z.string().min(1).max(700)).min(1).max(12),
  typicalTimeline: z.string().min(1).max(1000),
  escalationOptions: z.array(z.string().min(1).max(700)).max(10).default([]),
  officialLinks: z.array(OfficialLinkSchema).max(8).default([]),
  informationNotice: z.string().min(1).max(1200),
});

export type GuidanceResponse = z.infer<typeof GuidanceResponseSchema>;

export const LetterDraftSchema = z.object({
  subject: z.string().min(1).max(300),
  body: z.string().min(1).max(12000),
  missingFields: z.array(z.string().min(1).max(120)).max(15),
  letterFormat: z.enum(LETTER_FORMATS),
});

export type LetterDraft = z.infer<typeof LetterDraftSchema>;

export interface LetterSnapshot {
  subject: string;
  body: string;
  missingFields: string[];
  letterFormat: LetterFormat;
  note: string;
  timestamp: number;
}

export const EditLetterResponseSchema = z.object({
  status: z.enum(["updated", "needs_clarification", "confirmation_required"]),
  subject: z.string().min(1).max(300),
  body: z.string().min(1).max(12000),
  missingFields: z.array(z.string().min(1).max(120)).max(15),
  letterFormat: z.enum(LETTER_FORMATS),
  summaryMessage: z.string().min(1).max(500),
  clarificationPrompt: z.string().max(400).optional().default(""),
  pendingChangeDescription: z.string().max(400).optional().default(""),
});

export type EditLetterResponse = z.infer<typeof EditLetterResponseSchema>;

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "UNCONFIRMED_TRANSCRIPT"
  | "PAYLOAD_TOO_LARGE"
  | "AI_NOT_CONFIGURED"
  | "AI_AUTH_ERROR"
  | "AI_RATE_LIMITED"
  | "AI_MODEL_ERROR"
  | "AI_INVALID_RESPONSE"
  | "AI_UNAVAILABLE"
  | "INTERNAL_ERROR";

export interface ApiErrorPayload {
  error: string;
  code: ApiErrorCode;
  retryable: boolean;
}

export interface GuideRequestPayload {
  transcript: string;
  language: LanguageCode;
  confirmed: true;
}

export interface FollowUpMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: number;
}

export const ChatReplySchema = z.object({
  reply: z.string().min(1).max(3000),
});

export type ChatReply = z.infer<typeof ChatReplySchema>;

export interface DraftRequestPayload {
  transcript: string;
  language: LanguageCode;
  confirmed: true;
  guidanceSummary?: {
    category: IssueCategory;
    identifiedProblem: string;
    relevantOffice: string;
  };
  additionalFacts?: Record<string, string>;
  followUpNotes?: string[];
}

export type EditRequestPayload =
  | {
      mode: "voice_command";
      language: LanguageCode;
      confirmedTranscript: string;
      currentLetter: LetterDraft;
      instruction: string;
      confirmFactualChange?: boolean;
    }
  | {
      mode: "fill_missing_field";
      language: LanguageCode;
      confirmedTranscript: string;
      currentLetter: LetterDraft;
      fieldLabel: string;
      fieldValue: string;
    };
