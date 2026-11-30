export type LocalVoiceCommand =
  | { type: "undo" }
  | { type: "read_letter" }
  | { type: "confirm_pending" }
  | { type: "cancel_pending" }
  | { type: "ai_edit"; instruction: string };

const UNDO_PATTERNS = [
  /^undo(?:\s+last(?:\s+change)?)?$/i,
  /^go\s+back$/i,
  /^revert$/i,
  /^వెనక్కి(?:\s+తీసుకో)?$/,
  /^అండు$/,
  /^वापस\s*लो$/,
  /^अनडू$/,
  /^முந்தையது$/,
];

const READ_PATTERNS = [
  /^read(?:\s+the)?\s+letter$/i,
  /^read\s+aloud$/i,
  /^play(?:\s+the)?\s+letter$/i,
  /^లేఖ(?:\s+ను)?\s+చదువు$/,
  /^చదివి\s+వినిపించు$/,
  /^पत्र\s+पढ़ो$/,
  /^पढ़कर\s+सुनाओ$/,
  /^கடிதத்தைப்\s+படி$/,
];

const CONFIRM_PATTERNS = [
  /^(?:confirm|yes|apply(?:\s+change)?|ok|okay)$/i,
  /^(?:నిర్ధారించు|అవును|సరే)$/,
  /^(?:पुष्टि\s*करें|हाँ|ठीक\s*है)$/,
  /^(?:உறுதி|ஆம்|சரி)$/,
];

const CANCEL_PATTERNS = [
  /^(?:cancel|no|reject|stop)$/i,
  /^(?:రద్దు\s*చేయి|వద్దు|కాదు)$/,
  /^(?:रद्द\s*करें|नहीं)$/,
  /^(?:ரத்து|வேண்டாம்|இல்லை)$/,
];

/**
 * Classifies deterministic local commands before delegating content edits to the AI API.
 */
export function parseVoiceCommand(rawCommand: string): LocalVoiceCommand {
  const cleaned = rawCommand.trim().replace(/[.!?।]+$/g, "").trim();

  if (UNDO_PATTERNS.some((re) => re.test(cleaned))) {
    return { type: "undo" };
  }
  if (READ_PATTERNS.some((re) => re.test(cleaned))) {
    return { type: "read_letter" };
  }
  if (CONFIRM_PATTERNS.some((re) => re.test(cleaned))) {
    return { type: "confirm_pending" };
  }
  if (CANCEL_PATTERNS.some((re) => re.test(cleaned))) {
    return { type: "cancel_pending" };
  }
  return { type: "ai_edit", instruction: rawCommand.trim() };
}
