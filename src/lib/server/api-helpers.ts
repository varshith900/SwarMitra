import { NextResponse } from "next/server";
import type { ApiErrorPayload, OfficialLink } from "@/types/swarmitra";

const MAX_REQUEST_BYTES = 32 * 1024; // 32 KB safety limit

const TRUSTED_OFFICIAL_HOST_SUFFIXES = [
  ".gov.in",
  ".nic.in",
  "rbi.org.in",
  "npci.org.in",
  "npscra.nsdl.co.in",
  "epfindia.gov.in",
  "irdai.gov.in",
  "uidai.gov.in",
];

export function jsonNoStore<T>(data: T, status = 200): NextResponse<T> {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}

export function errorJson(
  status: number,
  payload: ApiErrorPayload
): NextResponse<ApiErrorPayload> {
  return jsonNoStore(payload, status);
}

export type ParsedJsonBodyResult =
  | { ok: true; data: unknown }
  | { ok: false; status: number; payload: ApiErrorPayload };

export async function readBoundedJsonBody(
  request: Request
): Promise<ParsedJsonBodyResult> {
  const contentLength = request.headers.get("content-length");
  if (contentLength) {
    const parsedLength = Number(contentLength);
    if (Number.isFinite(parsedLength) && parsedLength > MAX_REQUEST_BYTES) {
      return {
        ok: false,
        status: 413,
        payload: {
          error: "Request payload exceeds the 32 KB limit.",
          code: "PAYLOAD_TOO_LARGE",
          retryable: false,
        },
      };
    }
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return {
      ok: false,
      status: 400,
      payload: {
        error: "Unable to read request body.",
        code: "VALIDATION_ERROR",
        retryable: false,
      },
    };
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_REQUEST_BYTES) {
    return {
      ok: false,
      status: 413,
      payload: {
        error: "Request payload exceeds the 32 KB limit.",
        code: "PAYLOAD_TOO_LARGE",
        retryable: false,
      },
    };
  }

  try {
    const parsed: unknown = JSON.parse(rawText);
    return { ok: true, data: parsed };
  } catch {
    return {
      ok: false,
      status: 400,
      payload: {
        error: "Malformed JSON request body.",
        code: "VALIDATION_ERROR",
        retryable: false,
      },
    };
  }
}

export function isTrustedOfficialUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") {
      return false;
    }
    const hostname = parsed.hostname.toLowerCase();
    return TRUSTED_OFFICIAL_HOST_SUFFIXES.some(
      (suffix) =>
        hostname === suffix.replace(/^\./, "") || hostname.endsWith(suffix)
    );
  } catch {
    return false;
  }
}

export function filterTrustedOfficialLinks(
  links: OfficialLink[]
): OfficialLink[] {
  const seen = new Set<string>();
  const valid: OfficialLink[] = [];

  for (const link of links) {
    if (!isTrustedOfficialUrl(link.url)) continue;
    const normalized = link.url.trim();
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    valid.push({
      label: link.label.trim(),
      url: normalized,
      verifiedNote: link.verifiedNote.trim(),
    });
  }

  return valid;
}
