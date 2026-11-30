import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { filterTrustedOfficialLinks } from "@/lib/server/api-helpers";
import { pcmToWavBuffer } from "@/lib/server/audio";

const generateContentMock = vi.fn();

vi.mock("@google/genai", async () => {
  const actual =
    await vi.importActual<typeof import("@google/genai")>("@google/genai");
  return {
    ...actual,
    GoogleGenAI: class MockGoogleGenAI {
      models = {
        generateContent: generateContentMock,
      };
    },
  };
});

describe("API routes & Gemini integration", () => {
  const originalKey = process.env.LLM_API_KEY;
  const originalModel = process.env.LLM_MODEL;

  beforeEach(() => {
    generateContentMock.mockReset();
    delete process.env.LLM_API_KEY;
    delete process.env.LLM_MODEL;
  });

  afterEach(() => {
    if (originalKey === undefined) delete process.env.LLM_API_KEY;
    else process.env.LLM_API_KEY = originalKey;

    if (originalModel === undefined) delete process.env.LLM_MODEL;
    else process.env.LLM_MODEL = originalModel;
  });

  it("filters untrusted URLs from officialLinks", () => {
    const filtered = filterTrustedOfficialLinks([
      {
        label: "National Scholarship Portal",
        url: "https://scholarships.gov.in",
        verifiedNote: "Official portal",
      },
      {
        label: "Insecure HTTP",
        url: "http://scholarships.gov.in",
        verifiedNote: "Should drop non-HTTPS",
      },
      {
        label: "Hallucinated blog",
        url: "https://fake-gov-help.example.com/scholarship",
        verifiedNote: "Should drop untrusted domain",
      },
    ]);

    expect(filtered).toHaveLength(1);
    expect(filtered[0].url).toBe("https://scholarships.gov.in");
  });

  it("rejects unconfirmed transcripts and missing env config without fake AI responses", async () => {
    const { POST: guidePost } = await import("@/app/api/guide/route");
    const { POST: draftPost } = await import("@/app/api/draft/route");

    const unconfirmedReq = new Request("http://localhost/api/draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        transcript: "My scholarship has not arrived yet.",
        language: "en-IN",
        confirmed: false,
      }),
    });
    const unconfirmedRes = await draftPost(unconfirmedReq);
    expect(unconfirmedRes.status).toBe(400);

    const noConfigReq = new Request("http://localhost/api/guide", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        transcript:
          "My scholarship application was approved three months ago, but the amount has not been credited to my bank account.",
        language: "en-IN",
        confirmed: true,
      }),
    });
    const noConfigRes = await guidePost(noConfigReq);
    expect(noConfigRes.status).toBe(503);
    const noConfigJson = await noConfigRes.json();
    expect(noConfigJson.code).toBe("AI_NOT_CONFIGURED");
  });

  it("rejects oversized payloads and malformed Gemini JSON safely", async () => {
    process.env.LLM_API_KEY = "test-key-value";
    process.env.LLM_MODEL = "gemini-2.5-flash";

    const { POST: guidePost } = await import("@/app/api/guide/route");

    const hugeReq = new Request("http://localhost/api/guide", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        transcript: "a".repeat(35_000),
        language: "en-IN",
        confirmed: true,
      }),
    });
    const hugeRes = await guidePost(hugeReq);
    expect(hugeRes.status).toBe(413);

    generateContentMock.mockResolvedValueOnce({
      text: "NOT VALID JSON {{{",
    });

    const badAiReq = new Request("http://localhost/api/guide", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        transcript: "My pension has been delayed for two months.",
        language: "en-IN",
        confirmed: true,
      }),
    });
    const badAiRes = await guidePost(badAiReq);
    expect(badAiRes.status).toBe(502);
    const badAiJson = await badAiRes.json();
    expect(badAiJson.code).toBe("AI_INVALID_RESPONSE");
    expect(JSON.stringify(badAiJson)).not.toContain("NOT VALID JSON");
  });

  it("handles scholarship delay guidance, drafting, factual confirmation edit, and missing field insertion", async () => {
    process.env.LLM_API_KEY = "test-key-value";
    process.env.LLM_MODEL = "gemini-2.5-flash";

    const { POST: guidePost } = await import("@/app/api/guide/route");
    const { POST: draftPost } = await import("@/app/api/draft/route");
    const { POST: editPost } = await import("@/app/api/edit/route");

    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        isConfident: true,
        clarificationQuestion: "",
        identifiedProblem:
          "Approved scholarship amount has not been credited to the bank account after three months.",
        category: "scholarship_delay",
        categoryLabel: "Scholarship Delay",
        relevantOffice: "District Social Welfare / Scholarship Office & Bank",
        recommendedNextSteps: [
          "Check status on the official scholarship portal.",
          "Verify bank account Aadhaar seeding.",
        ],
        requiredDocuments: ["Application acknowledgement", "Bank passbook"],
        whatToExplain: ["Mention approval status and three-month delay."],
        typicalTimeline:
          "Processing times vary by state portal; verify on the official portal.",
        escalationOptions: ["State grievance helpline or CPGRAMS."],
        officialLinks: [
          {
            label: "National Scholarship Portal",
            url: "https://scholarships.gov.in",
            verifiedNote: "Official national scholarship portal",
          },
          {
            label: "Untrusted Link",
            url: "https://untrusted.example.org",
            verifiedNote: "Filtered out",
          },
        ],
        informationNotice:
          "This is general guidance, not legal advice. Confirm requirements officially.",
      }),
    });

    const guideRes = await guidePost(
      new Request("http://localhost/api/guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript:
            "My scholarship application was approved three months ago, but the amount has not been credited to my bank account.",
          language: "en-IN",
          confirmed: true,
        }),
      })
    );
    expect(guideRes.status).toBe(200);
    const guideJson = await guideRes.json();
    expect(guideJson.category).toBe("scholarship_delay");
    expect(guideJson.officialLinks).toHaveLength(1);

    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        subject: "Follow-up on Non-Credit of Approved Scholarship Amount",
        body: "From: [Blank]\nDate: [Blank]\nTo: The Scholarship Officer, [Blank]\n\nRespected Sir/Madam,\n\nMy scholarship application (Application No: [Blank]) was approved three months ago, but the amount has not been credited to my bank account.\n\nYours faithfully,\n[Blank]",
        missingFields: ["Applicant name", "Application number"],
        letterFormat: "scholarship_followup",
      }),
    });

    const draftRes = await draftPost(
      new Request("http://localhost/api/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript:
            "My scholarship application was approved three months ago, but the amount has not been credited to my bank account.",
          language: "en-IN",
          confirmed: true,
          guidanceSummary: {
            category: "scholarship_delay",
            identifiedProblem: guideJson.identifiedProblem,
            relevantOffice: guideJson.relevantOffice,
          },
        }),
      })
    );
    expect(draftRes.status).toBe(200);
    const draftJson = await draftRes.json();
    expect(draftJson.missingFields).toContain("Application number");
    expect(draftJson.body).toContain("[Blank]");

    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        status: "confirmation_required",
        subject: draftJson.subject,
        body: draftJson.body.replace(
          "Application No: [Blank]",
          "Application No: 4521"
        ),
        missingFields: ["Applicant name"],
        letterFormat: "scholarship_followup",
        summaryMessage: "Confirm adding application number 4521.",
        clarificationPrompt: "",
        pendingChangeDescription:
          "Add Application Number 4521 to the letter?",
      }),
    });

    const editRes = await editPost(
      new Request("http://localhost/api/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "voice_command",
          language: "en-IN",
          confirmedTranscript:
            "My scholarship application was approved three months ago, but the amount has not been credited to my bank account.",
          currentLetter: draftJson,
          instruction: "Add application number 4521",
          confirmFactualChange: false,
        }),
      })
    );
    expect(editRes.status).toBe(200);
    const editJson = await editRes.json();
    expect(editJson.status).toBe("confirmation_required");
    expect(editJson.pendingChangeDescription).toContain("4521");
  });

  it("handles incorrect bank transaction and pension payment delay scenarios", async () => {
    process.env.LLM_API_KEY = "test-key-value";
    process.env.LLM_MODEL = "gemini-2.5-flash";

    const { POST: guidePost } = await import("@/app/api/guide/route");
    const { POST: draftPost } = await import("@/app/api/draft/route");
    const { POST: editPost } = await import("@/app/api/edit/route");

    // Scenario 2: Incorrect bank transaction
    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        isConfident: true,
        clarificationQuestion: "",
        identifiedProblem: "Unauthorized or failed bank debit of Rs. 3,500.",
        category: "bank_transaction",
        categoryLabel: "Bank Transaction Problem",
        relevantOffice: "Home Bank Branch Manager / Grievance Cell",
        recommendedNextSteps: [
          "Submit a written dispute at your branch and obtain a complaint reference number.",
        ],
        requiredDocuments: ["Bank passbook", "SMS or transaction screenshot"],
        whatToExplain: ["Date and exact amount of disputed debit."],
        typicalTimeline:
          "Banks publish turnaround timelines on RBI/bank grievance portals; confirm with your branch.",
        escalationOptions: ["RBI Integrated Ombudsman Portal (CMS)"],
        officialLinks: [
          {
            label: "RBI CMS Portal",
            url: "https://cms.rbi.org.in",
            verifiedNote: "Official Reserve Bank of India complaint portal",
          },
        ],
        informationNotice:
          "General banking guidance only, not legal advice.",
      }),
    });

    const bankGuideRes = await guidePost(
      new Request("http://localhost/api/guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript:
            "Rs. 3,500 was deducted from my bank account yesterday without my permission.",
          language: "te-IN",
          confirmed: true,
        }),
      })
    );
    expect(bankGuideRes.status).toBe(200);
    const bankGuide = await bankGuideRes.json();
    expect(bankGuide.category).toBe("bank_transaction");

    // Scenario 3: Pension payment delay + missing field insertion
    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        subject: "Request for Release of Pending Monthly Pension",
        body: "From: [Blank]\nPPO Number: [Blank]\n\nRespected Sir/Madam,\n\nMy monthly pension has not been received for the last two months.\n\nYours faithfully,\n[Blank]",
        missingFields: ["Applicant name", "PPO number"],
        letterFormat: "pension_complaint",
      }),
    });

    const pensionDraftRes = await draftPost(
      new Request("http://localhost/api/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: "My pension has been delayed for two months.",
          language: "hi-IN",
          confirmed: true,
        }),
      })
    );
    expect(pensionDraftRes.status).toBe(200);
    const pensionDraft = await pensionDraftRes.json();
    expect(pensionDraft.letterFormat).toBe("pension_complaint");

    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        status: "updated",
        subject: pensionDraft.subject,
        body: pensionDraft.body.replace("PPO Number: [Blank]", "PPO Number: AP-88412"),
        missingFields: ["Applicant name"],
        letterFormat: "pension_complaint",
        summaryMessage: "Updated PPO number.",
        clarificationPrompt: "",
        pendingChangeDescription: "",
      }),
    });

    const fillRes = await editPost(
      new Request("http://localhost/api/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "fill_missing_field",
          language: "hi-IN",
          confirmedTranscript: "My pension has been delayed for two months.",
          currentLetter: pensionDraft,
          fieldLabel: "PPO number",
          fieldValue: "AP-88412",
        }),
      })
    );
    expect(fillRes.status).toBe(200);
    const fillJson = await fillRes.json();
    expect(fillJson.body).toContain("PPO Number: AP-88412");
    expect(fillJson.missingFields).not.toContain("PPO number");
  });

  it("generates valid WAV headers and audio from /api/tts", async () => {
    process.env.LLM_API_KEY = "test-key-value";
    process.env.LLM_MODEL = "gemini-2.5-flash";

    const fakePcm = Buffer.from([1, 0, 2, 0, 3, 0, 4, 0]);
    const wav = pcmToWavBuffer(fakePcm, { sampleRate: 24000 });
    expect(wav.toString("ascii", 0, 4)).toBe("RIFF");
    expect(wav.toString("ascii", 8, 12)).toBe("WAVE");
    expect(wav.length).toBe(44 + fakePcm.length);

    generateContentMock.mockResolvedValueOnce({
      candidates: [
        {
          content: {
            parts: [
              {
                inlineData: {
                  mimeType: "audio/L16;codec=pcm;rate=24000",
                  data: fakePcm.toString("base64"),
                },
              },
            ],
          },
        },
      ],
    });

    const { POST: ttsPost } = await import("@/app/api/tts/route");
    const ttsRes = await ttsPost(
      new Request("http://localhost/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: "నమస్కారం",
          language: "te-IN",
        }),
      })
    );

    expect(ttsRes.status).toBe(200);
    expect(ttsRes.headers.get("content-type")).toBe("audio/wav");
    const bodyBuf = Buffer.from(await ttsRes.arrayBuffer());
    expect(bodyBuf.toString("ascii", 0, 4)).toBe("RIFF");
  });

  it("supports continuous multi-turn voice chat via /api/chat", async () => {
    process.env.LLM_API_KEY = "test-key-value";
    process.env.LLM_MODEL = "gemini-2.5-flash";

    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        reply: "మీరు ఆధార్ కార్డు మరియు బ్యాంకు పాస్‌బుక్ నకలు తీసుకెళ్లండి.",
      }),
    });

    const { POST: chatPost } = await import("@/app/api/chat/route");
    const chatRes = await chatPost(
      new Request("http://localhost/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: "te-IN",
          confirmedTranscript: "నా స్కాలర్‌షిప్ ఇంకా రాలేదు.",
          guidanceSummary: {
            identifiedProblem: "Scholarship delay",
            relevantOffice: "Social Welfare Office",
            categoryLabel: "స్కాలర్‌షిప్ ఆలస్యం",
          },
          history: [
            { role: "user", text: "నేను ఎక్కడికి వెళ్లాలి?" },
            { role: "assistant", text: "మీ కళాశాల స్కాలర్‌షిప్ విభాగాన్ని కలవండి." },
          ],
          message: "ఏ పత్రాలు తీసుకెళ్లాలి?",
        }),
      })
    );

    expect(chatRes.status).toBe(200);
    const json = await chatRes.json();
    expect(json.reply).toContain("ఆధార్");
  });
});
