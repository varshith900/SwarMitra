"use client";

import React, { useCallback, useState } from "react";
import {
  CheckCircle2,
  Edit3,
  HelpCircle,
  Loader2,
  Mic,
  Square,
  Volume2,
} from "lucide-react";
import type { LanguageCode } from "@/types/swarmitra";
import type { TranslationBundle } from "@/lib/i18n";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { ActionButton, StatusBanner } from "@/components/ui/Primitives";

interface MissingFieldsPanelProps {
  selectedLanguage: LanguageCode;
  translations: TranslationBundle;
  missingFields: string[];
  isUpdating: boolean;
  onSpeakText: (text: string, lang?: LanguageCode) => void;
  onConfirmFieldValue: (
    fieldLabel: string,
    fieldValue: string
  ) => Promise<boolean>;
}

interface FieldInputState {
  field: string;
  value: string;
  awaitingConfirmation: boolean;
}

export function MissingFieldsPanel({
  selectedLanguage,
  translations,
  missingFields,
  isUpdating,
  onSpeakText,
  onConfirmFieldValue,
}: MissingFieldsPanelProps) {
  const t = translations.letterScreen;
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [inputState, setInputState] = useState<FieldInputState>({
    field: "",
    value: "",
    awaitingConfirmation: false,
  });

  const safeIndex =
    missingFields.length > 0
      ? Math.min(selectedIndex, missingFields.length - 1)
      : 0;
  const activeField = missingFields[safeIndex] ?? "";

  const draftValue = inputState.field === activeField ? inputState.value : "";
  const awaitingConfirmation =
    inputState.field === activeField ? inputState.awaitingConfirmation : false;

  const handleVoiceResult = useCallback(
    (spoken: string) => {
      const cleaned = spoken.trim();
      if (!cleaned || !activeField) return;
      setInputState((prev) => {
        const currentVal = prev.field === activeField ? prev.value.trim() : "";
        const nextVal = currentVal ? `${currentVal} ${cleaned}` : cleaned;
        onSpeakText(`${activeField}: ${nextVal}`, selectedLanguage);
        return {
          field: activeField,
          value: nextVal,
          awaitingConfirmation: true,
        };
      });
    },
    [activeField, onSpeakText, selectedLanguage]
  );

  const speechRec = useSpeechRecognition({
    language: selectedLanguage,
    continuous: false,
    onFinalResult: handleVoiceResult,
  });

  if (missingFields.length === 0) {
    return (
      <StatusBanner
        tone="success"
        title={t.missingInfoHeading}
        icon={
          <CheckCircle2
            className="h-5 w-5 text-[#047857]"
            aria-hidden="true"
          />
        }
      >
        <p>{t.missingInfoComplete}</p>
      </StatusBanner>
    );
  }

  const promptQuestion = `${t.missingPromptPrefix} ${activeField} ${t.missingPromptSuffix}`;

  const handleCaptureSubmit = () => {
    if (!draftValue.trim()) return;
    setInputState({
      field: activeField,
      value: draftValue,
      awaitingConfirmation: true,
    });
    onSpeakText(`${activeField}: ${draftValue.trim()}`, selectedLanguage);
  };

  const handleConfirmUpdate = async () => {
    const value = draftValue.trim();
    if (!value || !activeField) return;
    const ok = await onConfirmFieldValue(activeField, value);
    if (ok) {
      setInputState({
        field: "",
        value: "",
        awaitingConfirmation: false,
      });
    }
  };

  return (
    <div className="rounded-2xl border-2 border-[#d97706]/40 bg-[#fef3c7]/35 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
          <HelpCircle className="h-5 w-5 text-[#b45309]" aria-hidden="true" />
          <span>{t.missingInfoHeading}</span>
        </h2>
        <span className="rounded-full bg-[#fef3c7] border border-[#d97706]/50 px-3 py-0.5 text-xs font-bold text-[#78350f]">
          {missingFields.length}
        </span>
      </div>

      {/* Field selector pills */}
      <div className="flex flex-wrap gap-2">
        {missingFields.map((field, idx) => {
          const active = idx === safeIndex;
          return (
            <button
              key={field}
              type="button"
              onClick={() => {
                setSelectedIndex(idx);
                setInputState({
                  field,
                  value: "",
                  awaitingConfirmation: false,
                });
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? "bg-primary text-white"
                  : "bg-surface text-foreground border border-border hover:border-primary"
              }`}
            >
              {field}
            </button>
          );
        })}
      </div>

      {/* Prompt + read prompt aloud */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface p-3.5 border border-border">
        <p className="text-base font-semibold text-foreground">
          {promptQuestion}
        </p>
        <button
          type="button"
          onClick={() => onSpeakText(promptQuestion, selectedLanguage)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary-soft/60 px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary-soft cursor-pointer"
        >
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          <span>{translations.confirmScreen.readAloud}</span>
        </button>
      </div>

      {!awaitingConfirmation ? (
        <div className="space-y-3">
          <input
            type="text"
            value={draftValue}
            disabled={isUpdating}
            onChange={(e) =>
              setInputState({
                field: activeField,
                value: e.target.value,
                awaitingConfirmation: false,
              })
            }
            onKeyDown={(e) => {
              if (e.key === "Enter" && draftValue.trim()) {
                e.preventDefault();
                handleCaptureSubmit();
              }
            }}
            placeholder={`${activeField} — ${t.typeAnswerPlaceholder}`}
            className="min-h-[48px] w-full min-w-0 rounded-xl border-2 border-border bg-surface px-4 py-2.5 text-base text-foreground focus:border-primary"
          />

          <div className="flex flex-wrap gap-2.5">
            {speechRec.isSupported ? (
              <ActionButton
                variant={speechRec.isListening ? "danger" : "primary"}
                disabled={isUpdating}
                onClick={() =>
                  speechRec.isListening
                    ? speechRec.stopListening()
                    : speechRec.startListening(selectedLanguage)
                }
                className="flex-1 min-w-[160px]"
              >
                {speechRec.isListening ? (
                  <>
                    <Square
                      className="h-4 w-4 fill-current"
                      aria-hidden="true"
                    />
                    <span>{t.stopSpeakingAnswer}</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" aria-hidden="true" />
                    <span>{t.speakAnswer}</span>
                  </>
                )}
              </ActionButton>
            ) : null}

            {draftValue.trim() ? (
              <ActionButton
                variant="accent"
                disabled={isUpdating}
                onClick={handleCaptureSubmit}
                className="flex-1 min-w-[160px]"
              >
                <span>{t.confirmAndUpdateLetter}</span>
              </ActionButton>
            ) : null}
          </div>

          {speechRec.interimTranscript ? (
            <p className="text-sm italic text-foreground-muted">
              {speechRec.interimTranscript}
            </p>
          ) : null}

          {speechRec.errorKind ? (
            <p className="text-sm font-medium text-[#b42318]">
              {
                translations.recordScreen.errors[
                  speechRec.errorKind === "permission-denied"
                    ? "permissionDenied"
                    : speechRec.errorKind === "no-speech"
                      ? "noSpeech"
                      : speechRec.errorKind === "audio-capture"
                        ? "audioCapture"
                        : speechRec.errorKind === "network"
                          ? "network"
                          : speechRec.errorKind === "unsupported"
                            ? "unsupported"
                            : "unknown"
                ]
              }
            </p>
          ) : null}
        </div>
      ) : (
        <div className="rounded-xl border-2 border-accent bg-surface p-4 space-y-3">
          <p className="text-sm font-bold text-accent">
            {t.capturedAnswerHeading}
          </p>
          <p className="text-base font-semibold text-foreground">
            <span className="text-foreground-muted">{activeField}: </span>
            <span className="rounded bg-accent-soft px-2 py-0.5 font-mono">
              {draftValue}
            </span>
          </p>

          <div className="flex flex-wrap gap-2.5">
            <ActionButton
              variant="accent"
              disabled={isUpdating}
              onClick={handleConfirmUpdate}
            >
              {isUpdating ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{t.confirmAndUpdateLetter}</span>
            </ActionButton>

            <ActionButton
              variant="secondary"
              disabled={isUpdating}
              onClick={() =>
                onSpeakText(
                  `${activeField}: ${draftValue.trim()}`,
                  selectedLanguage
                )
              }
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              <span>{t.readBackButton}</span>
            </ActionButton>

            <ActionButton
              variant="ghost"
              disabled={isUpdating}
              onClick={() =>
                setInputState({
                  field: activeField,
                  value: draftValue,
                  awaitingConfirmation: false,
                })
              }
            >
              <Edit3 className="h-4 w-4" aria-hidden="true" />
              <span>{t.reenterAnswer}</span>
            </ActionButton>
          </div>
        </div>
      )}
    </div>
  );
}
