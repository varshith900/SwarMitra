import type { LetterFormat } from "@/types/swarmitra";

const BLANK_PATTERN = /(\[Blank\])/gi;

export interface BlankSegment {
  text: string;
  isBlank: boolean;
}

export function splitBlankTokens(text: string): BlankSegment[] {
  if (!text) return [];
  return text
    .split(BLANK_PATTERN)
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      isBlank: /^\[Blank\]$/i.test(part),
    }));
}

export function countBlankTokens(subject: string, body: string): number {
  const combined = `${subject}\n${body}`;
  const matches = combined.match(/\[Blank\]/gi);
  return matches ? matches.length : 0;
}

export function formatCompleteLetterText(
  subject: string,
  body: string
): string {
  const cleanSubject = subject.trim();
  const cleanBody = body.trim();
  if (!cleanSubject) return cleanBody;
  if (/^subject:/im.test(cleanBody)) {
    return cleanBody;
  }
  return `Subject: ${cleanSubject}\n\n${cleanBody}`;
}

export function formatLetterFormatLabel(format: LetterFormat): string {
  switch (format) {
    case "bank_complaint":
      return "Bank Complaint";
    case "scholarship_followup":
      return "Scholarship Follow-up";
    case "pension_complaint":
      return "Pension Complaint";
    case "insurance_claim":
      return "Insurance Claim Dispute";
    case "rti_application":
      return "RTI Application";
    case "general_government_complaint":
      return "Government Office Complaint";
  }
}

export function buildWhatsAppShareUrl(completeLetter: string): {
  url: string;
  isLong: boolean;
} {
  const encoded = encodeURIComponent(completeLetter);
  const isLong = completeLetter.length > 1600 || encoded.length > 3500;
  return {
    url: `https://wa.me/?text=${encoded}`,
    isLong,
  };
}

export function buildGmailShareUrl(
  subject: string,
  body: string
): { url: string; isLong: boolean } {
  const cleanSubject = subject.trim() || "Formal Application / Letter";
  const cleanBody = body.trim();
  const su = encodeURIComponent(cleanSubject);
  const encodedBody = encodeURIComponent(cleanBody);
  const isLong = cleanBody.length > 1600 || encodedBody.length > 3500;
  return {
    url: `https://mail.google.com/mail/?view=cm&fs=1&su=${su}&body=${encodedBody}`,
    isLong,
  };
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildPrintableLetterHtml(
  subject: string,
  body: string,
  isWordDoc = false
): string {
  const safeSubject = escapeHtml(subject.trim());
  const paragraphs = body
    .trim()
    .split(/\n/)
    .map((line) =>
      line.trim() === ""
        ? `<p style="margin: 0 0 10pt 0;">&nbsp;</p>`
        : `<p style="margin: 0 0 8pt 0; white-space: pre-wrap;">${escapeHtml(line)}</p>`
    )
    .join("\n");

  const htmlAttrs = isWordDoc
    ? `xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"`
    : "";

  return `<!DOCTYPE html>
<html ${htmlAttrs}>
<head>
  <meta charset="utf-8" />
  <title>${safeSubject || "SwarMitra Letter"}</title>
  <style>
    @page { margin: 20mm; }
    body {
      font-family: "Nirmala UI", "Noto Sans Telugu", "Noto Sans Devanagari", "Noto Sans Tamil", "Inter", Arial, sans-serif;
      color: #142b49;
      font-size: 12pt;
      line-height: 1.6;
      max-width: 720px;
      margin: 0 auto;
      padding: 16px;
    }
    .subject {
      font-size: 13pt;
      font-weight: 700;
      margin-bottom: 16pt;
      padding-bottom: 8pt;
      border-bottom: 1px solid #d0d7de;
    }
  </style>
</head>
<body>
  ${safeSubject ? `<div class="subject">Subject: ${safeSubject}</div>` : ""}
  <div class="body">${paragraphs}</div>
</body>
</html>`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof window === "undefined") {
    return false;
  }
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea selection copy
    }
  }

  try {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.left = "-9999px";
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(helper);
    return ok;
  } catch {
    return false;
  }
}

export function downloadLetterTxt(filename: string, content: string): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

export function downloadLetterWord(
  filename: string,
  subject: string,
  body: string
): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    const html = buildPrintableLetterHtml(subject, body, true);
    // Prefix UTF-8 BOM so Microsoft Word decodes Telugu/Hindi/Tamil characters accurately
    const blob = new Blob(["\uFEFF", html], {
      type: "application/msword;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

export function downloadLetterPdf(subject: string, body: string): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
  try {
    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    iframe.setAttribute("aria-hidden", "true");
    document.body.appendChild(iframe);

    const html = buildPrintableLetterHtml(subject, body, false);
    const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
    if (!doc || !iframe.contentWindow) {
      document.body.removeChild(iframe);
      return false;
    }

    doc.open();
    doc.write(html);
    doc.close();

    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } finally {
        setTimeout(() => {
          if (iframe.parentNode) {
            iframe.parentNode.removeChild(iframe);
          }
        }, 1500);
      }
    }, 150);

    return true;
  } catch {
    return false;
  }
}
