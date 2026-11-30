import type { LanguageCode } from "@/types/swarmitra";

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  cardTitle: string;
  regionHint: string;
  speechLang: LanguageCode;
  htmlLang: string;
  voiceSupportNote: string;
}

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  {
    code: "te-IN",
    nativeName: "తెలుగు",
    englishName: "Telugu",
    cardTitle: "తెలుగు – Telugu",
    regionHint: "Telangana & Andhra Pradesh",
    speechLang: "te-IN",
    htmlLang: "te",
    voiceSupportNote:
      "Uses browser speech recognition (te-IN). Best supported in Chrome on Android and desktop.",
  },
  {
    code: "hi-IN",
    nativeName: "हिन्दी",
    englishName: "Hindi",
    cardTitle: "हिन्दी – Hindi",
    regionHint: "All India",
    speechLang: "hi-IN",
    htmlLang: "hi",
    voiceSupportNote:
      "Uses browser speech recognition (hi-IN). Best supported in Chrome and Edge.",
  },
  {
    code: "ta-IN",
    nativeName: "தமிழ்",
    englishName: "Tamil",
    cardTitle: "தமிழ் – Tamil",
    regionHint: "Tamil Nadu",
    speechLang: "ta-IN",
    htmlLang: "ta",
    voiceSupportNote:
      "Uses browser speech recognition (ta-IN). Best supported in Chrome on Android and desktop.",
  },
  {
    code: "en-IN",
    nativeName: "English",
    englishName: "English",
    cardTitle: "English",
    regionHint: "English (India)",
    speechLang: "en-IN",
    htmlLang: "en-IN",
    voiceSupportNote:
      "Uses browser speech recognition (en-IN). Formal letters are always generated in English.",
  },
] as const;

export function getLanguageOption(code: LanguageCode): LanguageOption {
  return (
    LANGUAGE_OPTIONS.find((item) => item.code === code) ?? LANGUAGE_OPTIONS[3]
  );
}
