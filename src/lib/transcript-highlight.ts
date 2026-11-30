export type DetailKind = "date" | "amount" | "number_id" | "name";

export interface TranscriptSegment {
  text: string;
  kind?: DetailKind;
}

export interface DetectedDetail {
  value: string;
  kind: DetailKind;
}

interface PatternSpec {
  kind: DetailKind;
  regex: RegExp;
  captureGroup?: number;
}

const MATCH_PATTERNS: readonly PatternSpec[] = [
  // Monetary amounts (Rupee symbol, Rs, INR, lakh/crore, or Indian language currency words)
  {
    kind: "amount",
    regex:
      /(?:₹\s?\d[\d,]*(?:\.\d{1,2})?|\b(?:Rs\.?|INR)\s?\d[\d,]*(?:\.\d{1,2})?|\b\d[\d,]*(?:\.\d{1,2})?\s?(?:rupees?|rs\.?|inr|lakh|lakhs|crore|crores|రూపాయలు|లక్ష|లక్షలు|వేలు|रुपये|रुपए|लाख|हज़ार|हजार|ரூபாய்|லட்சம்|ஆயிரம்)\b)/giu,
  },
  // Dates and clear durations
  {
    kind: "date",
    regex:
      /(?:\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b|\b\d{1,2}\s+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{2,4}\b|\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{2,4})?\b|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d+)\s+(?:days?|weeks?|months?|years?)\s+(?:ago|back)\b|\b(?:last|past)\s+(?:week|month|year)\b)/giu,
  },
  // Application, reference, PPO, policy, transaction, account numbers (must contain at least one digit)
  {
    kind: "number_id",
    regex:
      /(?:\b(?:application|app|ref(?:erence)?|ppo|account|a\/c|policy|transaction|txn|utr|upi|ticket|complaint|grievance|aadhaar|pan|ifsc|roll|hall\s*ticket|registration|reg)\b\s*(?:no\.?|number|id|#|:)?\s*[:#-]?\s*(?=[A-Z0-9/-]*\d)[A-Z0-9][A-Z0-9/-]{2,}\b|\b[A-Z]{2,6}[-/]?\d{3,}[A-Z0-9-]*\b|\b\d{4,}\b)/giu,
  },
  // Explicit self-introduced names (capture group 1 highlights only the name itself)
  {
    kind: "name",
    regex:
      /\b(?:[Mm]y\s+[Nn]ame\s+[Ii]s|[Ii]\s+[Aa]m|[Tt]his\s+[Ii]s|[Nn]ame\s*:|[Aa]pplicant\s*:)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/gu,
    captureGroup: 1,
  },
  // Titled names (Mr., Mrs., Smt., Sri, Dr., etc.)
  {
    kind: "name",
    regex:
      /\b(?:Mr\.|Mrs\.|Ms\.|Dr\.|Sri|Smt\.?)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2}/gu,
  },
];

interface RawMatch {
  start: number;
  end: number;
  kind: DetailKind;
}

/**
 * Splits transcript text into plain and highlighted segments without ever mutating characters.
 */
export function segmentTranscript(transcript: string): TranscriptSegment[] {
  if (!transcript) {
    return [];
  }

  const candidates: RawMatch[] = [];

  for (const { kind, regex, captureGroup } of MATCH_PATTERNS) {
    const flags = regex.flags.includes("g") ? regex.flags : `${regex.flags}g`;
    const localRegex = new RegExp(regex.source, flags);
    let match: RegExpExecArray | null;
    while ((match = localRegex.exec(transcript)) !== null) {
      if (match[0].length === 0) {
        localRegex.lastIndex += 1;
        continue;
      }
      if (captureGroup && match[captureGroup]) {
        const groupText = match[captureGroup];
        const offsetInMatch = match[0].indexOf(groupText);
        if (offsetInMatch >= 0) {
          const start = match.index + offsetInMatch;
          candidates.push({
            start,
            end: start + groupText.length,
            kind,
          });
          continue;
        }
      }
      candidates.push({
        start: match.index,
        end: match.index + match[0].length,
        kind,
      });
    }
  }

  // Sort earlier start first, then longer match first so more specific patterns win
  candidates.sort((a, b) => a.start - b.start || b.end - a.end);

  const accepted: RawMatch[] = [];
  let cursor = 0;
  for (const item of candidates) {
    if (item.start >= cursor) {
      accepted.push(item);
      cursor = item.end;
    }
  }

  const segments: TranscriptSegment[] = [];
  let pos = 0;
  for (const item of accepted) {
    if (item.start > pos) {
      segments.push({ text: transcript.slice(pos, item.start) });
    }
    segments.push({
      text: transcript.slice(item.start, item.end),
      kind: item.kind,
    });
    pos = item.end;
  }

  if (pos < transcript.length) {
    segments.push({ text: transcript.slice(pos) });
  }

  return segments;
}

/**
 * Extracts unique highlighted items preserving original text verbatim.
 */
export function extractDetectedDetails(transcript: string): DetectedDetail[] {
  const segments = segmentTranscript(transcript);
  const seen = new Set<string>();
  const results: DetectedDetail[] = [];

  for (const seg of segments) {
    if (!seg.kind) continue;
    const trimmed = seg.text.trim();
    if (!trimmed) continue;
    const key = `${seg.kind}:${trimmed}`;
    if (!seen.has(key)) {
      seen.add(key);
      results.push({ value: trimmed, kind: seg.kind });
    }
  }

  return results;
}
