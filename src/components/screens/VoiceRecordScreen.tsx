"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Info,
  Keyboard,
  Mic,
  MicOff,
  RotateCcw,
  Square,
} from "lucide-react";
import type { LanguageCode } from "@/types/swarmitra";
import type { TranslationBundle } from "@/lib/i18n";
import { getLanguageOption } from "@/lib/languages";
import {
  useSpeechRecognition,
  type SpeechRecognitionErrorKind,
} from "@/hooks/useSpeechRecognition";
import { ActionButton, Card, StatusBanner } from "@/components/ui/Primitives";

interface VoiceRecordScreenProps {
  selectedLanguage: LanguageCode;
  translations: TranslationBundle;
  transcript: string;
  onChangeTranscript: (updater: string | ((prev: string) => string)) => void;
  onBack: () => void;
  onContinueToConfirm: () => void;
}

function getErrorMessage(
  errorKind: SpeechRecognitionErrorKind,
  translations: TranslationBundle
): string {
  const errMap = translations.recordScreen.errors;
  switch (errorKind) {
    case "unsupported":
      return errMap.unsupported;
    case "permission-denied":
      return errMap.permissionDenied;
    case "no-speech":
      return errMap.noSpeech;
    case "audio-capture":
      return errMap.audioCapture;
    case "network":
      return errMap.network;
    case "aborted":
      return errMap.aborted;
    default:
      return errMap.unknown;
  }
}

export function VoiceRecordScreen({
  selectedLanguage,
  translations,
  transcript,
  onChangeTranscript,
  onBack,
  onContinueToConfirm,
}: VoiceRecordScreenProps) {
  const [validationError, setValidationError] = useState<string>("");
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const t = translations.recordScreen;
  const langInfo = getLanguageOption(selectedLanguage);

  const handleFinalSpeech = useCallback(
    (finalChunk: string) => {
      setValidationError("");
      const trimmed = finalChunk.trim();
      if (!trimmed) return;
      onChangeTranscript((prev) => {
        const base = prev.trim();
        return base ? `${base} ${trimmed}` : trimmed;
      });
    },
    [onChangeTranscript]
  );

  const {
    isSupported,
    isSecure,
    status,
    isListening,
    interimTranscript,
    errorKind,
    startListening,
    stopListening,
    clearError,
  } = useSpeechRecognition({
    language: selectedLanguage,
    continuous: true,
    onFinalResult: handleFinalSpeech,
  });

  useEffect(() => {
    if (!isListening) {
      return;
    }
    const timerId = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => {
      window.clearInterval(timerId);
    };
  }, [isListening]);

  const formattedDuration = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, "0")}:${String(elapsedSeconds % 60).padStart(2, "0")}`;

  const handleMicToggle = () => {
    setValidationError("");
    if (isListening) {
      stopListening();
    } else {
      setElapsedSeconds(0);
      startListening(selectedLanguage);
    }
  };

  const handleClearAndRetry = () => {
    if (isListening) {
      stopListening();
    }
    clearError();
    setValidationError("");
    onChangeTranscript("");
  };

  const handleReview = () => {
    if (isListening) {
      stopListening();
    }
    if (!transcript.trim()) {
      setValidationError(t.emptyTranscriptError);
      return;
    }
    setValidationError("");
    onContinueToConfirm();
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="space-y-5">
          <div className="space-y-1.5 text-center">
            <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">
              {t.heading}
            </h1>
            <p className="text-base text-foreground-muted sm:text-lg">
              {t.instruction}
            </p>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft/60 px-3 py-1 text-xs font-bold text-primary">
              <span>
                {langInfo.cardTitle} ({langInfo.speechLang})
              </span>
            </p>
          </div>

          {!isSupported || !isSecure ? (
            <StatusBanner
              tone="warning"
              icon={
                <AlertTriangle
                  className="h-5 w-5 text-[#d97706]"
                  aria-hidden="true"
                />
              }
            >
              <p className="font-semibold">{t.browserSupportWarning}</p>
            </StatusBanner>
          ) : null}

          {errorKind ? (
            <StatusBanner
              tone="error"
              icon={<MicOff className="h-5 w-5 text-[#b91c1c]" aria-hidden="true" />}
            >
              <p>{getErrorMessage(errorKind, translations)}</p>
              <div className="mt-2">
                <ActionButton
                  variant="secondary"
                  onClick={() => {
                    clearError();
                    startListening(selectedLanguage);
                  }}
                  className="min-h-[40px] px-4 py-1.5 text-sm"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>{translations.retry}</span>
                </ActionButton>
              </div>
            </StatusBanner>
          ) : null}

          {/* Desktop 2-column studio: Voice recorder left, transcript + tips right */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-primary-soft/35 px-4 py-8 lg:col-span-5">
              <div className="relative flex items-center justify-center">
                {isListening ? (
                  <span
                    aria-hidden="true"
                    className="absolute h-36 w-36 rounded-full bg-[#b42318]/20 animate-ping"
                  />
                ) : null}
                <button
                  type="button"
                  onClick={handleMicToggle}
                  disabled={!isSupported}
                  aria-pressed={isListening}
                  aria-label={isListening ? t.tapToStop : t.tapToSpeak}
                  className={`relative z-10 flex h-28 w-28 flex-col items-center justify-center gap-1.5 rounded-full text-white shadow-lg transition-transform active:scale-95 cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 sm:h-32 sm:w-32 ${
                    isListening
                      ? "bg-[#b42318] hover:bg-[#912018] ring-4 ring-terracotta-soft"
                      : "bg-navy hover:bg-navy-hover ring-4 ring-primary-soft"
                  }`}
                >
                  {isListening ? (
                    <Square className="h-9 w-9 fill-current" aria-hidden="true" />
                  ) : (
                    <Mic className="h-10 w-10" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="text-center space-y-2">
                <p className="text-lg font-bold text-navy">
                  {isListening ? t.tapToStop : t.tapToSpeak}
                </p>

                {isListening ? (
                  <div className="flex items-center justify-center gap-3">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-5 items-end gap-1"
                    >
                      <span className="h-3 w-1 rounded-full bg-[#b42318] animate-mic-bar" />
                      <span
                        className="h-5 w-1 rounded-full bg-[#b42318] animate-mic-bar"
                        style={{ animationDelay: "150ms" }}
                      />
                      <span
                        className="h-4 w-1 rounded-full bg-[#b42318] animate-mic-bar"
                        style={{ animationDelay: "300ms" }}
                      />
                      <span
                        className="h-5 w-1 rounded-full bg-[#b42318] animate-mic-bar"
                        style={{ animationDelay: "450ms" }}
                      />
                    </span>
                    <span className="font-mono text-sm font-bold text-[#7a271a]">
                      {formattedDuration}
                    </span>
                  </div>
                ) : null}

                <div
                  role="status"
                  aria-live="polite"
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-sm font-semibold ${
                    isListening
                      ? "bg-terracotta-soft text-[#7a271a] border border-[#b42318]/40"
                      : "bg-surface text-foreground-muted border border-border"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 rounded-full ${
                      isListening ? "bg-[#b42318]" : "bg-primary"
                    }`}
                  />
                  <span>
                    {status === "listening"
                      ? t.listeningStatus
                      : status === "stopping"
                        ? t.stoppingStatus
                        : transcript.trim()
                          ? "Voice / text captured — ready to review"
                          : t.idleStatus}
                  </span>
                </div>
              </div>

              {interimTranscript ? (
                <div
                  aria-live="polite"
                  className="w-full rounded-xl border border-primary/30 bg-surface p-3.5 text-sm text-foreground"
                >
                  <span className="block text-xs font-bold uppercase tracking-wide text-primary">
                    {t.liveSpeechLabel}
                  </span>
                  <p className="mt-1 italic text-foreground-muted">
                    {interimTranscript}
                  </p>
                </div>
              ) : null}
            </div>

            <div className="space-y-4 lg:col-span-7">
              <StatusBanner
                tone="info"
                title={t.examplePromptHeading}
                icon={<Info className="h-5 w-5 text-primary" aria-hidden="true" />}
              >
                <p>{t.examplePromptText}</p>
                <p className="mt-1 text-xs text-foreground-muted">
                  {t.languagePackCaveat}
                </p>
              </StatusBanner>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="voice-transcript-input"
                    className="flex items-center gap-2 text-base font-bold text-foreground"
                  >
                    <Keyboard className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>{t.capturedTextLabel}</span>
                  </label>
                  {transcript ? (
                    <button
                      type="button"
                      onClick={handleClearAndRetry}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm font-semibold text-[#b42318] hover:bg-terracotta-soft cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>{t.clearAndRetry}</span>
                    </button>
                  ) : null}
                </div>

                <p className="text-sm text-foreground-muted">
                  {t.typeInsteadHeading}
                </p>

                <textarea
                  id="voice-transcript-input"
                  rows={6}
                  value={transcript}
                  onChange={(e) => {
                    setValidationError("");
                    onChangeTranscript(e.target.value);
                  }}
                  placeholder={t.typeInsteadPlaceholder}
                  className="w-full rounded-xl border-2 border-border bg-surface p-4 text-base text-foreground placeholder:text-foreground-muted/70 focus:border-primary"
                />

                {validationError ? (
                  <StatusBanner tone="error">
                    <p className="font-semibold">{validationError}</p>
                  </StatusBanner>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
            <ActionButton variant="secondary" onClick={onBack}>
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              <span>{translations.back}</span>
            </ActionButton>
            <ActionButton variant="accent" onClick={handleReview}>
              <span>{t.reviewButton}</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </ActionButton>
          </div>
        </div>
      </Card>
    </div>
  );
}
