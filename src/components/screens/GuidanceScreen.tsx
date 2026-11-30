"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  HelpCircle,
  Loader2,
  MessageSquareText,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import type {
  ApiErrorPayload,
  FollowUpMessage,
  GuidanceResponse,
  LanguageCode,
} from "@/types/swarmitra";
import type { TranslationBundle } from "@/lib/i18n";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { ActionButton, Card, StatusBanner } from "@/components/ui/Primitives";
import { FollowUpChat } from "@/components/guidance/FollowUpChat";

interface GuidanceScreenProps {
  selectedLanguage: LanguageCode;
  translations: TranslationBundle;
  confirmedTranscript: string;
  guidance: GuidanceResponse | null;
  followUpMessages: FollowUpMessage[];
  isLoading: boolean;
  error: ApiErrorPayload | null;
  onAddFollowUpMessages: (msgs: FollowUpMessage[]) => void;
  onRetry: () => void;
  onBackToConfirm: () => void;
  onGenerateLetter: () => void;
}

function buildGuidanceSpeechText(
  guidance: GuidanceResponse,
  translations: TranslationBundle
): string {
  const t = translations.guidanceScreen;
  const parts = [
    `${t.identifiedProblem}. ${guidance.identifiedProblem}`,
    `${t.relevantOffice}. ${guidance.relevantOffice}`,
    `${t.recommendedNextSteps}. ${guidance.recommendedNextSteps.join(". ")}`,
  ];
  if (guidance.requiredDocuments.length > 0) {
    parts.push(
      `${t.requiredDocuments}. ${guidance.requiredDocuments.join(", ")}`
    );
  }
  if (guidance.typicalTimeline) {
    parts.push(`${t.typicalTimeline}. ${guidance.typicalTimeline}`);
  }
  return parts.join(". ");
}

export function GuidanceScreen({
  selectedLanguage,
  translations,
  confirmedTranscript,
  guidance,
  followUpMessages,
  isLoading,
  error,
  onAddFollowUpMessages,
  onRetry,
  onBackToConfirm,
  onGenerateLetter,
}: GuidanceScreenProps) {
  const t = translations.guidanceScreen;
  const speech = useSpeechSynthesis(selectedLanguage);
  const [autoSpeakEnabled, setAutoSpeakEnabled] = useState<boolean>(true);
  const [activeSpeechId, setActiveSpeechId] = useState<string | null>(null);
  const lastSpokenProblemRef = useRef<string>("");

  const speakGuidance = speech.speak;
  const stopGuidanceSpeech = speech.stop;

  useEffect(() => {
    if (!guidance || !autoSpeakEnabled) return;
    const key = `${selectedLanguage}:${guidance.identifiedProblem}`;
    if (lastSpokenProblemRef.current === key) return;
    lastSpokenProblemRef.current = key;
    const timer = window.setTimeout(() => {
      setActiveSpeechId("guidance-main");
      void speakGuidance(
        buildGuidanceSpeechText(guidance, translations),
        selectedLanguage
      );
    }, 60);
    return () => {
      window.clearTimeout(timer);
    };
  }, [
    autoSpeakEnabled,
    guidance,
    selectedLanguage,
    speakGuidance,
    translations,
  ]);

  const handleListenToggle = () => {
    if (!guidance) return;
    const isMain = activeSpeechId === "guidance-main";
    if (isMain && speech.status === "loading") return;
    if (isMain && speech.status === "playing") {
      speech.pause();
    } else if (isMain && speech.status === "paused") {
      speech.resume();
    } else {
      setActiveSpeechId("guidance-main");
      void speech.speak(
        buildGuidanceSpeechText(guidance, translations),
        selectedLanguage
      );
    }
  };

  if (isLoading) {
    return (
      <Card>
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center justify-center gap-4 py-14 text-center"
        >
          <Loader2
            className="h-12 w-12 animate-spin text-primary"
            aria-hidden="true"
          />
          <p className="text-lg font-bold text-foreground">{t.loadingMessage}</p>
          <ActionButton variant="secondary" onClick={onBackToConfirm}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{translations.back}</span>
          </ActionButton>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <div className="space-y-5">
          <StatusBanner
            tone="error"
            title={
              error.code === "AI_NOT_CONFIGURED"
                ? translations.apiErrors.notConfigured
                : error.error
            }
            icon={<AlertTriangle className="h-5 w-5 text-[#b42318]" aria-hidden="true" />}
          >
            {error.code === "AI_NOT_CONFIGURED" ? (
              <p className="text-sm">{t.aiConfigHint}</p>
            ) : null}
          </StatusBanner>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <ActionButton variant="secondary" onClick={onBackToConfirm}>
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              <span>{translations.back}</span>
            </ActionButton>
            <ActionButton variant="primary" onClick={onRetry}>
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
              <span>{translations.retry}</span>
            </ActionButton>
          </div>
        </div>
      </Card>
    );
  }

  if (!guidance) {
    return null;
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h1 className="text-2xl font-extrabold text-navy sm:text-3xl">
                {t.heading}
              </h1>
              <p className="text-base text-foreground-muted">{t.subtitle}</p>
            </div>

            {speech.isSupported ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const next = !autoSpeakEnabled;
                    setAutoSpeakEnabled(next);
                    if (!next) stopGuidanceSpeech();
                  }}
                  aria-pressed={autoSpeakEnabled}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    autoSpeakEnabled
                      ? "border-primary/40 bg-primary-soft text-primary"
                      : "border-border bg-surface text-foreground-muted"
                  }`}
                >
                  {autoSpeakEnabled ? (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Auto-voice</span>
                </button>

                <ActionButton
                  variant={
                    speech.status === "playing" ? "secondary" : "primary"
                  }
                  disabled={speech.status === "loading"}
                  onClick={handleListenToggle}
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
                      <span>{translations.confirmScreen.pauseSpeech}</span>
                    </>
                  ) : speech.status === "paused" ? (
                    <>
                      <Play className="h-4 w-4" aria-hidden="true" />
                      <span>{translations.confirmScreen.resumeSpeech}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      <span>{t.listenGuidance}</span>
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
                    <span>{translations.confirmScreen.stopSpeech}</span>
                  </ActionButton>
                ) : null}
              </div>
            ) : null}
          </div>

          {speech.status === "error" && speech.playbackError ? (
            <StatusBanner
              tone="warning"
              icon={<AlertTriangle className="h-5 w-5 text-[#d7a75b]" aria-hidden="true" />}
            >
              <p className="text-sm font-medium">{speech.playbackError}</p>
            </StatusBanner>
          ) : null}

          {!guidance.isConfident ? (
            <StatusBanner
              tone="warning"
              title={t.uncertainNotice}
              icon={<HelpCircle className="h-5 w-5 text-[#d7a75b]" aria-hidden="true" />}
            >
              {guidance.clarificationQuestion ? (
                <p className="font-medium">{guidance.clarificationQuestion}</p>
              ) : null}
              <div className="mt-3">
                <ActionButton
                  variant="secondary"
                  onClick={() => {
                    speech.stop();
                    onBackToConfirm();
                  }}
                  className="min-h-[42px] text-sm"
                >
                  <span>{t.addClarificationButton}</span>
                </ActionButton>
              </div>
            </StatusBanner>
          ) : null}

          {/* Identified problem & office */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-primary-soft/45 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  {t.categoryLabel}
                </span>
                <span className="rounded-full bg-primary px-3 py-0.5 text-xs font-bold text-white">
                  {guidance.categoryLabel}
                </span>
              </div>
              <h2 className="text-sm font-bold text-foreground-muted">
                {t.identifiedProblem}
              </h2>
              <p className="text-base font-semibold text-foreground">
                {guidance.identifiedProblem}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-accent-soft/55 p-4 space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <Building2 className="h-5 w-5" aria-hidden="true" />
                <h2 className="text-sm font-bold uppercase tracking-wider">
                  {t.relevantOffice}
                </h2>
              </div>
              <p className="text-base font-semibold text-foreground">
                {guidance.relevantOffice}
              </p>
            </div>
          </div>

          {/* Recommended next steps */}
          <div className="rounded-xl border border-border bg-surface p-4 sm:p-5 space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-navy">
              <CheckCircle2 className="h-5 w-5 text-primary" aria-hidden="true" />
              <span>{t.recommendedNextSteps}</span>
            </h2>
            <ol className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
              {guidance.recommendedNextSteps.map((step, index) => (
                <li
                  key={`${index}-${step}`}
                  className="flex items-start gap-3 rounded-xl border border-border/60 bg-background/70 p-3.5"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="text-base text-foreground">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Documents & What to explain */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-navy">
                <FileCheck2 className="h-5 w-5 text-primary" aria-hidden="true" />
                <span>{t.requiredDocuments}</span>
              </h2>
              <ul className="space-y-2 text-sm sm:text-base text-foreground">
                {guidance.requiredDocuments.map((doc, idx) => (
                  <li key={`${idx}-${doc}`} className="flex items-start gap-2">
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-navy">
                <MessageSquareText className="h-5 w-5 text-primary" aria-hidden="true" />
                <span>{t.whatToExplain}</span>
              </h2>
              <ul className="space-y-2 text-sm sm:text-base text-foreground">
                {guidance.whatToExplain.map((point, idx) => (
                  <li key={`${idx}-${point}`} className="flex items-start gap-2">
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-navy" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Timeline & Escalation */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-background/70 p-4 space-y-2">
              <h2 className="flex items-center gap-2 text-base font-bold text-navy">
                <Clock className="h-5 w-5 text-primary" aria-hidden="true" />
                <span>{t.typicalTimeline}</span>
              </h2>
              <p className="text-sm sm:text-base text-foreground">
                {guidance.typicalTimeline}
              </p>
            </div>

            {guidance.escalationOptions.length > 0 ? (
              <div className="rounded-xl border border-border bg-background/70 p-4 space-y-2">
                <h2 className="text-base font-bold text-navy">
                  {t.escalationOptions}
                </h2>
                <ul className="space-y-1.5 text-sm sm:text-base text-foreground">
                  {guidance.escalationOptions.map((item, idx) => (
                    <li key={`${idx}-${item}`} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground-muted" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          {/* Official portals */}
          <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
            <h2 className="text-base font-bold text-navy">
              {t.officialLinks}
            </h2>
            {guidance.officialLinks.length > 0 ? (
              <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {guidance.officialLinks.map((link) => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col gap-1 rounded-xl border border-primary/30 bg-primary-soft/45 p-3 transition-colors hover:bg-primary-soft"
                    >
                      <span className="inline-flex items-center gap-1.5 font-bold text-navy">
                        <span>{link.label}</span>
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="text-xs font-mono text-foreground-muted break-all">
                        {link.url}
                      </span>
                      <span className="text-xs text-foreground">
                        {link.verifiedNote}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-foreground-muted">{t.noLinksNote}</p>
            )}
          </div>

          {/* Safety notice */}
          <StatusBanner
            tone="info"
            icon={<ShieldAlert className="h-5 w-5 text-primary" aria-hidden="true" />}
          >
            <p className="text-sm">{guidance.informationNotice}</p>
          </StatusBanner>

          {/* Continuous Multi-Turn Voice & Text Follow-Up Chat */}
          <FollowUpChat
            selectedLanguage={selectedLanguage}
            translations={translations}
            confirmedTranscript={confirmedTranscript}
            guidance={guidance}
            messages={followUpMessages}
            autoSpeakEnabled={autoSpeakEnabled}
            speechStatus={speech.status}
            activeSpeechId={activeSpeechId}
            onAddMessages={onAddFollowUpMessages}
            onSpeakMessage={(id, txt) => {
              setActiveSpeechId(id);
              void speech.speak(txt, selectedLanguage);
            }}
            onPauseSpeech={speech.pause}
            onResumeSpeech={speech.resume}
            onStopSpeech={speech.stop}
          />

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
            <ActionButton
              variant="secondary"
              onClick={() => {
                speech.stop();
                onBackToConfirm();
              }}
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              <span>{translations.back}</span>
            </ActionButton>

            <ActionButton
              variant="accent"
              onClick={() => {
                speech.stop();
                onGenerateLetter();
              }}
              className="py-3.5 text-lg"
            >
              <span>{t.generateLetterButton}</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </ActionButton>
          </div>
        </div>
      </Card>
    </div>
  );
}
