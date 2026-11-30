import { describe, expect, it } from "vitest";
import {
  buildGmailShareUrl,
  buildPrintableLetterHtml,
  buildWhatsAppShareUrl,
  countBlankTokens,
  formatCompleteLetterText,
  splitBlankTokens,
} from "@/lib/letter-utils";
import { parseVoiceCommand } from "@/lib/voice-commands";
import { getTranslations } from "@/lib/i18n";
import { SUPPORTED_LANGUAGES } from "@/types/swarmitra";

describe("letter utilities & voice commands", () => {
  it("counts and splits [Blank] placeholders cleanly", () => {
    const subject = "Delay in scholarship credit for [Blank]";
    const body =
      "From: [Blank]\nApplication No: [Blank]\nAmount: Rs. 10,000\nYours faithfully,\n[Blank]";

    expect(countBlankTokens(subject, body)).toBe(4);
    const tokens = splitBlankTokens(body);
    expect(tokens.filter((t) => t.isBlank)).toHaveLength(3);
    expect(tokens.map((t) => t.text).join("")).toBe(body);
  });

  it("formats complete letter and encodes WhatsApp & Gmail share URLs safely", () => {
    const full = formatCompleteLetterText(
      "Scholarship Disbursement Delay",
      "Respected Sir,\n\nMy scholarship is delayed."
    );
    expect(full).toContain("Subject: Scholarship Disbursement Delay");
    const wa = buildWhatsAppShareUrl(full);
    expect(wa.url.startsWith("https://wa.me/?text=")).toBe(true);
    expect(decodeURIComponent(wa.url.replace("https://wa.me/?text=", ""))).toBe(
      full
    );
    expect(wa.isLong).toBe(false);

    const gmail = buildGmailShareUrl("స్కాలర్‌షిప్ ఆలస్యం", "వివరాలు [Blank]");
    expect(gmail.url.startsWith("https://mail.google.com/mail/?view=cm&fs=1&su=")).toBe(true);
    expect(gmail.url).toContain(encodeURIComponent("స్కాలర్‌షిప్ ఆలస్యం"));

    const wordHtml = buildPrintableLetterHtml("విషయం", "ప్రారంభ వాక్యం", true);
    expect(wordHtml).toContain("urn:schemas-microsoft-com:office:word");
    expect(wordHtml).toContain("విషయం");
    expect(wordHtml).toContain("ప్రారంభ వాక్యం");
  });

  it("parses deterministic voice commands and delegates AI commands", () => {
    expect(parseVoiceCommand("Undo.")).toEqual({ type: "undo" });
    expect(parseVoiceCommand("Read the letter")).toEqual({
      type: "read_letter",
    });
    expect(parseVoiceCommand("confirm")).toEqual({ type: "confirm_pending" });
    expect(parseVoiceCommand("Make it shorter")).toEqual({
      type: "ai_edit",
      instruction: "Make it shorter",
    });
  });

  it("provides full translation bundles for all 4 supported languages", () => {
    for (const lang of SUPPORTED_LANGUAGES) {
      const bundle = getTranslations(lang);
      expect(bundle.steps3).toHaveLength(3);
      expect(bundle.letterScreen.disclaimer).toContain("SwarMitra");
    }
  });
});
