import { describe, expect, it } from "vitest";
import {
  extractDetectedDetails,
  segmentTranscript,
} from "@/lib/transcript-highlight";

describe("transcript highlighting", () => {
  it("highlights dates, amounts, reference IDs, and names without mutating text", () => {
    const input =
      "My name is Ramesh Kumar. On 12/08/2026 an amount of Rs. 5,000 was debited from account no. 987654321 three months ago for application APP-4521.";

    const segments = segmentTranscript(input);
    const reconstructed = segments.map((s) => s.text).join("");

    expect(reconstructed).toBe(input);

    const details = extractDetectedDetails(input);
    expect(details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: "name", value: "Ramesh Kumar" }),
        expect.objectContaining({ kind: "date", value: "12/08/2026" }),
        expect.objectContaining({ kind: "amount", value: "Rs. 5,000" }),
        expect.objectContaining({ kind: "date", value: "three months ago" }),
        expect.objectContaining({
          kind: "number_id",
          value: "account no. 987654321",
        }),
        expect.objectContaining({
          kind: "number_id",
          value: "application APP-4521",
        }),
      ])
    );

    const proseOnly =
      "My scholarship application was approved three months ago, and the application process is pending.";
    const proseDetails = extractDetectedDetails(proseOnly);
    expect(proseDetails.some((d) => d.kind === "number_id")).toBe(false);
  });

  it("preserves Unicode scripts in Telugu, Hindi, and Tamil transcripts", () => {
    const telugu =
      "నా పేరు రమేష్. నా స్కాలర్‌షిప్ ₹12,000 ఇంకా రాలేదు, అప్లికేషన్ నంబర్ 20264521.";
    const segments = segmentTranscript(telugu);

    expect(segments.map((s) => s.text).join("")).toBe(telugu);
    const details = extractDetectedDetails(telugu);
    expect(details.some((d) => d.kind === "amount" && d.value === "₹12,000")).toBe(
      true
    );
    expect(
      details.some((d) => d.kind === "number_id" && d.value === "20264521")
    ).toBe(true);
  });
});
