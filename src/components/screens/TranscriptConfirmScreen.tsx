"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckSquare,
  Edit3,
  Loader2,
  Mic,
  Pause,
  Play,
  Square,
  Volume2,
} from "lucide-react";
import type { LanguageCode } from "@/types/swarmitra";
import type { TranslationBundle } from "@/lib/i18n";
import {
  extractDetectedDetails,
  segmentTranscript,
  type DetailKind,
} from "@/lib/transcript-highlight";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { ActionButton, Card, StatusBanner } from "@/components/ui/Primitives";

interface TranscriptConfirmScreenProps {
  selectedLanguage: LanguageCode;
  translations: TranslationBundle;
  transcript: string;
  isConfirmed: boolean;
  onChangeTranscript: (nextText: string) => void;
  onSetConfirmed: (confirmed: boolean) => void;
  onRecordAgain: () => void;
  onConfirmAndContinue: () => void;
}

const DETAIL_BADGE_STYLES: Record<DetailKind, string> = {
  date: "bg-primary-soft text-primary border-primary/30",
  amount: "bg-[#d1fae5] text-[#065f46] border-[#059669]/30",
  number_id: "bg-[#fef3c7] text-[#92400e] border-[#d97706]/40",
  name: "bg-[#ede9fe] text-[#5b21b6] border-[#7c3aed]/30",
};

export function TranscriptConfirmScreen({
  selectedLanguage,
  translations,
  transcript,
  isConfirmed,
  onChangeTranscript,
  onSetConfirmed,
  onRecordAgain,
  onConfirmAndContinue,
}: TranscriptConfirmScreenProps) {
  const t = translations.confirmScreen;
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [isEditFocused, setIsEditFocused] = useState<boolean>(false);
  const [confirmError, setConfirmError] = useState<string>("");

  const speech = useSpeechSynthesis(selectedLanguage);

  const segments = useMemo(() => segmentTranscript(transcript), [transcript]);
  const detectedDetails = useMemo(
    () => extractDetectedDetails(transcript),
    [transcript]
  );

  const handleEditFocus = () => {
    setIsEditFocused(true);
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 10);
  };

  const handleReadToggle = () => {
    if (!transcript.trim() || speech.status === "loading") return;
    if (speech.status === "playing") {
      speech.pause();
    } else if (speech.status === "paused") {
      speech.resume();
    } else {
      void speech.speak(transcript, selectedLanguage);
    }
  };

  const handleProceed = () => {
    if (!transcript.trim()) {
      setConfirmError(translations.recordScreen.emptyTranscriptError);
      return;
    }
    if (!isConfirmed) {
      setConfirmError(t.confirmNeededError);
      return;
    }
    speech.stop();
    setConfirmError("");
    onConfirmAndContinue();
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="space-y-5">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">
              {t.heading}
            </h1>
            <p className="text-base text-foreground-muted">{t.subtitle}</p>
          </div>

          {/* Speech Playback Controls */}
          <div className="rounded-xl border border-border bg-surface-muted/45 p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {speech.isSupported ? (
                <>
                  <ActionButton
                    variant={
                      speech.status === "playing" ? "secondary" : "primary"
                    }
                    onClick={handleReadToggle}
                    disabled={!transcript.trim() || speech.status === "loading"}
                    className="min-h-[44px]"
                  >
                    {speech.status === "loading" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Preparing voice...</span>
                      </>
                    ) : speech.status === "playing" ? (
                      <>
                        <Pause className="h-4 w-4" aria-hidden="true" />
                        <span>{t.pauseSpeech}</span>
                      </>
                    ) : speech.status === "paused" ? (
                      <>
                        <Play className="h-4 w-4" aria-hidden="true" />
                        <span>{t.resumeSpeech}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                        <span>{t.readAloud}</span>
                      </>
                    )}
                  </ActionButton>

                  {speech.status === "loading" ||
                  speech.status === "playing" ||
                  speech.status === "paused" ? (
                    <ActionButton
                      variant="danger"
                      onClick={speech.stop}
                      className="min-h-[44px]"
                    >
                      <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                      <span>{t.stopSpeech}</span>
                    </ActionButton>
                  ) : null}

                  {speech.status === "playing" || speech.status === "paused" ? (
                    <span
                      role="status"
                      className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-sm font-semibold text-accent"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {speech.status === "playing"
                          ? t.speechPlaying
                          : t.speechPaused}
                      </span>
                    </span>
                  ) : null}
                </>
              ) : (
                <p className="text-sm font-medium text-foreground-muted">
                  {t.speechUnsupported}
                </p>
              )}
            </div>

            {speech.status === "error" && speech.playbackError ? (
              <p className="flex items-start gap-2 text-xs font-medium text-[#7a271a]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{speech.playbackError}</span>
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* Highlighted read-only view of important facts */}
            <div className="space-y-2.5 rounded-2xl border border-border bg-background p-4 lg:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-navy">
                  {t.detectedDetailsHeading}
                </h2>
                <button
                  type="button"
                  onClick={handleEditFocus}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary-soft/50 px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary-soft cursor-pointer"
                >
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  <span>{t.editTranscript}</span>
                </button>
              </div>
              <p className="text-xs text-foreground-muted">
                {t.detectedDetailsHelp}
              </p>

              <div className="rounded-xl border border-border bg-surface p-3.5 text-base leading-relaxed text-foreground whitespace-pre-wrap">
                {segments.length === 0 ? (
                  <span className="text-foreground-muted">—</span>
                ) : (
                  segments.map((seg, idx) =>
                    seg.kind ? (
                      <mark
                        key={`${idx}-${seg.text}`}
                        className={`mx-0.5 inline rounded-md border px-1.5 py-0.5 font-semibold ${DETAIL_BADGE_STYLES[seg.kind]}`}
                      >
                        {seg.text}
                      </mark>
                    ) : (
                      <React.Fragment key={idx}>{seg.text}</React.Fragment>
                    )
                  )
                )}
              </div>

              {detectedDetails.length > 0 ? (
                <ul className="flex flex-wrap gap-2 pt-1">
                  {detectedDetails.map((item) => (
                    <li
                      key={`${item.kind}-${item.value}`}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${DETAIL_BADGE_STYLES[item.kind]}`}
                    >
                      <span>{t.detailTypes[item.kind]}:</span>
                      <span className="font-mono">{item.value}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs font-medium text-foreground-muted">
                  {t.noDetailsDetected}
                </p>
              )}
            </div>

            {/* Editable Transcript + Confirmation Gate */}
            <div className="space-y-4 lg:col-span-7">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="confirm-transcript-textarea"
                    className="text-base font-bold text-navy"
                  >
                    {t.transcriptLabel}
                  </label>
                  {isEditFocused ? (
                    <span className="text-xs font-semibold text-accent">
                      {t.saveTranscriptEdit}
                    </span>
                  ) : null}
                </div>
                <textarea
                  ref={textareaRef}
                  id="confirm-transcript-textarea"
                  rows={6}
                  value={transcript}
                  onFocus={() => setIsEditFocused(true)}
                  onBlur={() => setIsEditFocused(false)}
                  onChange={(e) => {
                    setConfirmError("");
                    onSetConfirmed(false);
                    onChangeTranscript(e.target.value);
                  }}
                  className="w-full rounded-xl border-2 border-border bg-surface p-4 text-base text-foreground focus:border-primary"
                />
              </div>

              <label className="flex min-h-[52px] cursor-pointer items-start gap-3 rounded-xl border-2 border-primary/35 bg-primary-soft/35 p-4 hover:bg-primary-soft/55">
                <input
                  type="checkbox"
                  checked={isConfirmed}
                  onChange={(e) => {
                    setConfirmError("");
                    onSetConfirmed(e.target.checked);
                  }}
                  className="mt-1 h-5 w-5 shrink-0 accent-primary cursor-pointer"
                />
                <span className="flex items-center gap-2 text-base font-bold text-foreground">
                  <CheckSquare
                    className="h-5 w-5 shrink-0 text-primary hidden sm:inline"
                    aria-hidden="true"
                  />
                  <span>{t.confirmationCheckboxLabel}</span>
                </span>
              </label>

              {confirmError ? (
                <StatusBanner tone="error">
                  <p className="font-semibold">{confirmError}</p>
                </StatusBanner>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
            <ActionButton
              variant="secondary"
              onClick={() => {
                speech.stop();
                onRecordAgain();
              }}
            >
              <Mic className="h-5 w-5" aria-hidden="true" />
              <span>{t.recordAgain}</span>
            </ActionButton>

            <ActionButton variant="accent" onClick={handleProceed}>
              <span>{t.confirmAndContinue}</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </ActionButton>
          </div>
        </div>
      </Card>
    </div>
  );
}
