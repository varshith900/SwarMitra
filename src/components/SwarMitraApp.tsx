"use client";

import React, { useCallback, useEffect, useState } from "react";
import type {
  ApiErrorPayload,
  FollowUpMessage,
  GuidanceResponse,
  LanguageCode,
  LetterDraft,
  LetterSnapshot,
  WorkflowStep,
} from "@/types/swarmitra";
import { getTranslations } from "@/lib/i18n";
import { getLanguageOption } from "@/lib/languages";
import { StepHeader } from "@/components/StepHeader";
import { HomeScreen } from "@/components/screens/HomeScreen";
import { VoiceRecordScreen } from "@/components/screens/VoiceRecordScreen";
import { TranscriptConfirmScreen } from "@/components/screens/TranscriptConfirmScreen";
import { GuidanceScreen } from "@/components/screens/GuidanceScreen";
import { LetterScreen } from "@/components/screens/LetterScreen";

const STEP_INDEX: Record<WorkflowStep, number> = {
  home: 0,
  record: 1,
  confirm: 2,
  guidance: 3,
  letter: 4,
};

export function SwarMitraApp() {
  const [selectedLanguage, setSelectedLanguage] =
    useState<LanguageCode>("en-IN");
  const [currentStep, setCurrentStep] = useState<WorkflowStep>("home");
  const [maxReachedStep, setMaxReachedStep] = useState<WorkflowStep>("home");

  const [transcript, setTranscript] = useState<string>("");
  const [isTranscriptConfirmed, setIsTranscriptConfirmed] =
    useState<boolean>(false);

  const [guidance, setGuidance] = useState<GuidanceResponse | null>(null);
  const [followUpMessages, setFollowUpMessages] = useState<FollowUpMessage[]>(
    []
  );
  const [isGuidanceLoading, setIsGuidanceLoading] = useState<boolean>(false);
  const [guidanceError, setGuidanceError] = useState<ApiErrorPayload | null>(
    null
  );

  const [letter, setLetter] = useState<LetterDraft | null>(null);
  const [editHistory, setEditHistory] = useState<LetterSnapshot[]>([]);
  const [isDraftLoading, setIsDraftLoading] = useState<boolean>(false);
  const [draftError, setDraftError] = useState<ApiErrorPayload | null>(null);

  const [showStartOverDialog, setShowStartOverDialog] =
    useState<boolean>(false);

  const translations = getTranslations(selectedLanguage);

  // Keep <html lang="..."> synced with user's selected language
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = getLanguageOption(selectedLanguage).htmlLang;
    }
  }, [selectedLanguage]);

  const navigateToStep = useCallback((nextStep: WorkflowStep) => {
    setCurrentStep(nextStep);
    setMaxReachedStep((prev) =>
      STEP_INDEX[nextStep] > STEP_INDEX[prev] ? nextStep : prev
    );
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const handleChangeTranscript = useCallback(
    (updater: string | ((prev: string) => string)) => {
      setTranscript(updater);
      // Any edit resets confirmation & stale AI outputs until re-confirmed
      setIsTranscriptConfirmed(false);
      setGuidance(null);
      setFollowUpMessages([]);
      setGuidanceError(null);
      setLetter(null);
      setDraftError(null);
      setEditHistory([]);
    },
    []
  );

  const fetchGuidance = useCallback(
    async (languageOverride?: LanguageCode) => {
      if (!isTranscriptConfirmed || !transcript.trim()) {
        return;
      }

      const targetLanguage = languageOverride ?? selectedLanguage;
      setIsGuidanceLoading(true);
      setGuidanceError(null);

      try {
        const response = await fetch("/api/guide", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            transcript: transcript.trim(),
            language: targetLanguage,
            confirmed: true,
          }),
        });

        const data: unknown = await response.json();
        if (!response.ok) {
          setGuidanceError(data as ApiErrorPayload);
          return;
        }

        setGuidance(data as GuidanceResponse);
      } catch {
        setGuidanceError({
          error: translations.apiErrors.network,
          code: "AI_UNAVAILABLE",
          retryable: true,
        });
      } finally {
        setIsGuidanceLoading(false);
      }
    },
    [
      isTranscriptConfirmed,
      selectedLanguage,
      transcript,
      translations.apiErrors.network,
    ]
  );

  const fetchDraftLetter = useCallback(async () => {
    if (!isTranscriptConfirmed || !transcript.trim()) {
      return;
    }

    setIsDraftLoading(true);
    setDraftError(null);

    try {
      const followUpNotes = followUpMessages
        .filter((m) => m.role === "user")
        .map((m) => m.text);

      const response = await fetch("/api/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: transcript.trim(),
          language: selectedLanguage,
          confirmed: true,
          guidanceSummary: guidance
            ? {
                category: guidance.category,
                identifiedProblem: guidance.identifiedProblem,
                relevantOffice: guidance.relevantOffice,
              }
            : undefined,
          followUpNotes: followUpNotes.length > 0 ? followUpNotes : undefined,
        }),
      });

      const data: unknown = await response.json();
      if (!response.ok) {
        setDraftError(data as ApiErrorPayload);
        return;
      }

      setLetter(data as LetterDraft);
      setEditHistory([]);
    } catch {
      setDraftError({
        error: translations.apiErrors.network,
        code: "AI_UNAVAILABLE",
        retryable: true,
      });
    } finally {
      setIsDraftLoading(false);
    }
  }, [
    followUpMessages,
    guidance,
    isTranscriptConfirmed,
    selectedLanguage,
    transcript,
    translations.apiErrors.network,
  ]);

  const handleConfirmAndContinue = useCallback(() => {
    if (!isTranscriptConfirmed || !transcript.trim()) return;
    navigateToStep("guidance");
    if (!guidance) {
      void fetchGuidance();
    }
  }, [
    fetchGuidance,
    guidance,
    isTranscriptConfirmed,
    navigateToStep,
    transcript,
  ]);

  const handleGenerateLetter = useCallback(() => {
    if (!isTranscriptConfirmed || !transcript.trim()) return;
    navigateToStep("letter");
    if (!letter) {
      void fetchDraftLetter();
    }
  }, [
    fetchDraftLetter,
    isTranscriptConfirmed,
    letter,
    navigateToStep,
    transcript,
  ]);

  const handleUpdateLetter = useCallback(
    (nextLetter: LetterDraft, snapshotNote?: string) => {
      if (snapshotNote && letter) {
        setEditHistory((prev) => [
          ...prev.slice(-24),
          {
            subject: letter.subject,
            body: letter.body,
            missingFields: letter.missingFields,
            letterFormat: letter.letterFormat,
            note: snapshotNote,
            timestamp: Date.now(),
          },
        ]);
      }
      setLetter(nextLetter);
    },
    [letter]
  );

  const handleUndoLetter = useCallback(() => {
    setEditHistory((prev) => {
      if (prev.length === 0) return prev;
      const previous = prev[prev.length - 1];
      setLetter({
        subject: previous.subject,
        body: previous.body,
        missingFields: previous.missingFields,
        letterFormat: previous.letterFormat,
      });
      return prev.slice(0, -1);
    });
  }, []);

  const handleStartOverConfirmed = useCallback(() => {
    setShowStartOverDialog(false);
    setTranscript("");
    setIsTranscriptConfirmed(false);
    setGuidance(null);
    setFollowUpMessages([]);
    setGuidanceError(null);
    setLetter(null);
    setDraftError(null);
    setEditHistory([]);
    setCurrentStep("home");
    setMaxReachedStep("home");
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <StepHeader
        currentStep={currentStep}
        maxReachedStep={maxReachedStep}
        selectedLanguage={selectedLanguage}
        translations={translations}
        onSelectStep={navigateToStep}
        onChangeLanguage={(lang) => {
          setSelectedLanguage(lang);
          // Clear cached guidance & letter in previous language so next steps match newly selected language
          setGuidance(null);
          setFollowUpMessages([]);
          setLetter(null);
          if (currentStep === "guidance" && isTranscriptConfirmed) {
            void fetchGuidance(lang);
          }
        }}
        onRequestStartOver={() => setShowStartOverDialog(true)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {currentStep === "home" ? (
          <HomeScreen
            selectedLanguage={selectedLanguage}
            translations={translations}
            onSelectLanguage={setSelectedLanguage}
            onGetStarted={() => navigateToStep("record")}
          />
        ) : null}

        {currentStep === "record" ? (
          <VoiceRecordScreen
            selectedLanguage={selectedLanguage}
            translations={translations}
            transcript={transcript}
            onChangeTranscript={handleChangeTranscript}
            onBack={() => navigateToStep("home")}
            onContinueToConfirm={() => navigateToStep("confirm")}
          />
        ) : null}

        {currentStep === "confirm" ? (
          <TranscriptConfirmScreen
            selectedLanguage={selectedLanguage}
            translations={translations}
            transcript={transcript}
            isConfirmed={isTranscriptConfirmed}
            onChangeTranscript={handleChangeTranscript}
            onSetConfirmed={setIsTranscriptConfirmed}
            onRecordAgain={() => navigateToStep("record")}
            onConfirmAndContinue={handleConfirmAndContinue}
          />
        ) : null}

        {currentStep === "guidance" ? (
          <GuidanceScreen
            selectedLanguage={selectedLanguage}
            translations={translations}
            confirmedTranscript={transcript}
            guidance={guidance}
            followUpMessages={followUpMessages}
            isLoading={isGuidanceLoading}
            error={guidanceError}
            onAddFollowUpMessages={(msgs) =>
              setFollowUpMessages((prev) => [...prev, ...msgs])
            }
            onRetry={() => void fetchGuidance()}
            onBackToConfirm={() => navigateToStep("confirm")}
            onGenerateLetter={handleGenerateLetter}
          />
        ) : null}

        {currentStep === "letter" ? (
          <LetterScreen
            selectedLanguage={selectedLanguage}
            translations={translations}
            confirmedTranscript={transcript}
            letter={letter}
            editHistory={editHistory}
            isLoading={isDraftLoading}
            error={draftError}
            onRetryDraft={() => void fetchDraftLetter()}
            onBackToGuidance={() => navigateToStep("guidance")}
            onUpdateLetter={handleUpdateLetter}
            onUndoLetter={handleUndoLetter}
            onRequestStartOver={() => setShowStartOverDialog(true)}
          />
        ) : null}
      </main>

      {showStartOverDialog ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="start-over-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-xl space-y-4">
            <h2
              id="start-over-title"
              className="text-xl font-bold text-foreground"
            >
              {translations.startOver}
            </h2>
            <p className="text-base text-foreground-muted">
              {translations.startOverConfirm}
            </p>
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowStartOverDialog(false)}
                className="min-h-[44px] rounded-xl border border-border px-4 py-2 font-semibold text-foreground hover:bg-surface-muted cursor-pointer"
              >
                {translations.cancel}
              </button>
              <button
                type="button"
                onClick={handleStartOverConfirmed}
                className="min-h-[44px] rounded-xl bg-[#b91c1c] px-4 py-2 font-semibold text-white hover:bg-[#991b1b] cursor-pointer"
              >
                {translations.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
