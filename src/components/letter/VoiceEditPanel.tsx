"use client";

import React, { useCallback, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Mic,
  Send,
  Square,
  Undo2,
  Volume2,
} from "lucide-react";
import type { LanguageCode } from "@/types/swarmitra";
import type { TranslationBundle } from "@/lib/i18n";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { ActionButton, StatusBanner } from "@/components/ui/Primitives";

export interface PendingConfirmationState {
  instruction: string;
  description: string;
  proposedSubject: string;
  proposedBody: string;
  proposedMissingFields: string[];
}

interface VoiceEditPanelProps {
  selectedLanguage: LanguageCode;
  translations: TranslationBundle;
  isUpdating: boolean;
  canUndo: boolean;
  undoCount: number;
  feedbackMessage: string;
  clarificationPrompt: string;
  pendingConfirmation: PendingConfirmationState | null;
  onSubmitCommand: (commandText: string) => Promise<void>;
  onConfirmPending: () => void;
  onCancelPending: () => void;
  onUndo: () => void;
  onReadLetter: () => void;
  onSpeakText: (text: string, lang?: LanguageCode) => void;
}

export function VoiceEditPanel({
  selectedLanguage,
  translations,
  isUpdating,
  canUndo,
  undoCount,
  feedbackMessage,
  clarificationPrompt,
  pendingConfirmation,
  onSubmitCommand,
  onConfirmPending,
  onCancelPending,
  onUndo,
  onReadLetter,
  onSpeakText,
}: VoiceEditPanelProps) {
  const t = translations.letterScreen;
  const [commandInput, setCommandInput] = useState<string>("");

  const handleVoiceCommand = useCallback(
    (spokenText: string) => {
      const cleaned = spokenText.trim();
      if (!cleaned) return;
      setCommandInput(cleaned);
      void onSubmitCommand(cleaned);
    },
    [onSubmitCommand]
  );

  const speechRec = useSpeechRecognition({
    language: selectedLanguage,
    continuous: false,
    onFinalResult: handleVoiceCommand,
  });

  const handleSubmit = async (textToRun?: string) => {
    const cmd = (textToRun ?? commandInput).trim();
    if (!cmd || isUpdating) return;
    await onSubmitCommand(cmd);
    if (!textToRun) {
      setCommandInput("");
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-foreground">
            {t.voiceEditHeading}
          </h2>
          <p className="text-sm text-foreground-muted">{t.voiceEditHelp}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <ActionButton
            variant="secondary"
            disabled={!canUndo || isUpdating}
            onClick={onUndo}
            className="min-h-[42px] px-3.5 py-2 text-sm"
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
            <span>
              {t.undo}
              {undoCount > 0 ? ` (${undoCount})` : ""}
            </span>
          </ActionButton>

          <ActionButton
            variant="secondary"
            disabled={isUpdating}
            onClick={onReadLetter}
            className="min-h-[42px] px-3.5 py-2 text-sm"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            <span>{t.readLetter}</span>
          </ActionButton>
        </div>
      </div>

      {/* Suggestion chips */}
      <div className="flex flex-wrap gap-2">
        {t.voiceEditExamples.map((example) => (
          <button
            key={example}
            type="button"
            disabled={isUpdating}
            onClick={() => void handleSubmit(example)}
            className="rounded-full border border-border bg-surface-muted/70 px-3 py-1.5 text-xs font-semibold text-foreground hover:border-primary hover:bg-primary-soft/40 cursor-pointer disabled:opacity-50"
          >
            &ldquo;{example}&rdquo;
          </button>
        ))}
      </div>

      {/* Voice + text command input */}
      <div className="space-y-2.5">
        <input
          type="text"
          value={commandInput}
          disabled={isUpdating}
          onChange={(e) => setCommandInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void handleSubmit();
            }
          }}
          placeholder={t.commandPlaceholder}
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
                  <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>{t.stopCommand}</span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" aria-hidden="true" />
                  <span>{t.speakCommand}</span>
                </>
              )}
            </ActionButton>
          ) : null}

          <ActionButton
            variant="accent"
            disabled={!commandInput.trim() || isUpdating}
            onClick={() => void handleSubmit()}
            className="flex-1 min-w-[160px]"
          >
            {isUpdating ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{t.applyCommand}</span>
          </ActionButton>
        </div>
      </div>

      {speechRec.interimTranscript ? (
        <p className="text-sm italic text-foreground-muted">
          {speechRec.interimTranscript}
        </p>
      ) : null}

      {pendingConfirmation ? (
        <StatusBanner
          tone="warning"
          title={t.pendingConfirmHeading}
          icon={<AlertTriangle className="h-5 w-5 text-[#d97706]" aria-hidden="true" />}
        >
          <p className="font-medium">{pendingConfirmation.description}</p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            <ActionButton
              variant="accent"
              onClick={onConfirmPending}
              className="min-h-[42px] text-sm"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{t.confirmChangeButton}</span>
            </ActionButton>
            <ActionButton
              variant="secondary"
              onClick={() =>
                onSpeakText(pendingConfirmation.description, selectedLanguage)
              }
              className="min-h-[42px] text-sm"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              <span>{t.readBackButton}</span>
            </ActionButton>
            <ActionButton
              variant="ghost"
              onClick={onCancelPending}
              className="min-h-[42px] text-sm"
            >
              <span>{translations.cancel}</span>
            </ActionButton>
          </div>
        </StatusBanner>
      ) : null}

      {clarificationPrompt ? (
        <StatusBanner
          tone="info"
          icon={<AlertTriangle className="h-5 w-5 text-primary" aria-hidden="true" />}
        >
          <p className="font-medium">{clarificationPrompt}</p>
        </StatusBanner>
      ) : null}

      {feedbackMessage ? (
        <StatusBanner
          tone="success"
          icon={<CheckCircle2 className="h-5 w-5 text-[#047857]" aria-hidden="true" />}
        >
          <p>{feedbackMessage}</p>
        </StatusBanner>
      ) : null}
    </div>
  );
}
