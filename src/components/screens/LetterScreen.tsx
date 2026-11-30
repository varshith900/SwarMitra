"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  Edit3,
  Eye,
  FileText,
  Loader2,
  Mail,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Share2,
  ShieldAlert,
  Square,
  Volume2,
} from "lucide-react";
import type {
  ApiErrorPayload,
  EditLetterResponse,
  LanguageCode,
  LetterDraft,
  LetterSnapshot,
} from "@/types/swarmitra";
import type { TranslationBundle } from "@/lib/i18n";
import {
  buildGmailShareUrl,
  buildWhatsAppShareUrl,
  copyTextToClipboard,
  countBlankTokens,
  downloadLetterPdf,
  downloadLetterTxt,
  downloadLetterWord,
  formatCompleteLetterText,
  formatLetterFormatLabel,
  splitBlankTokens,
} from "@/lib/letter-utils";
import { parseVoiceCommand } from "@/lib/voice-commands";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { ActionButton, Card, StatusBanner } from "@/components/ui/Primitives";
import { MissingFieldsPanel } from "@/components/letter/MissingFieldsPanel";
import {
  VoiceEditPanel,
  type PendingConfirmationState,
} from "@/components/letter/VoiceEditPanel";

interface LetterScreenProps {
  selectedLanguage: LanguageCode;
  translations: TranslationBundle;
  confirmedTranscript: string;
  letter: LetterDraft | null;
  editHistory: LetterSnapshot[];
  isLoading: boolean;
  error: ApiErrorPayload | null;
  onRetryDraft: () => void;
  onBackToGuidance: () => void;
  onUpdateLetter: (nextLetter: LetterDraft, snapshotNote?: string) => void;
  onUndoLetter: () => void;
  onRequestStartOver: () => void;
}

export function LetterScreen({
  selectedLanguage,
  translations,
  confirmedTranscript,
  letter,
  editHistory,
  isLoading,
  error,
  onRetryDraft,
  onBackToGuidance,
  onUpdateLetter,
  onUndoLetter,
  onRequestStartOver,
}: LetterScreenProps) {
  const t = translations.letterScreen;
  const speech = useSpeechSynthesis(selectedLanguage);

  const [isManualEditing, setIsManualEditing] = useState<boolean>(false);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [actionError, setActionError] = useState<string>("");
  const [feedbackMessage, setFeedbackMessage] = useState<string>("");
  const [clarificationPrompt, setClarificationPrompt] = useState<string>("");
  const [pendingConfirmation, setPendingConfirmation] =
    useState<PendingConfirmationState | null>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">(
    "idle"
  );
  const [downloadFailed, setDownloadFailed] = useState<boolean>(false);
  const manualSnapshotCapturedRef = useRef<boolean>(false);

  const blankCount = useMemo(
    () => (letter ? countBlankTokens(letter.subject, letter.body) : 0),
    [letter]
  );

  const bodySegments = useMemo(
    () => (letter ? splitBlankTokens(letter.body) : []),
    [letter]
  );

  const completeLetterText = useMemo(
    () => (letter ? formatCompleteLetterText(letter.subject, letter.body) : ""),
    [letter]
  );

  const whatsAppShare = useMemo(
    () => buildWhatsAppShareUrl(completeLetterText),
    [completeLetterText]
  );

  const gmailShare = useMemo(
    () =>
      letter
        ? buildGmailShareUrl(letter.subject, letter.body)
        : { url: "", isLong: false },
    [letter]
  );

  const handleReadLetter = () => {
    if (!completeLetterText || speech.status === "loading") return;
    if (speech.status === "playing") {
      speech.pause();
    } else if (speech.status === "paused") {
      speech.resume();
    } else {
      void speech.speak(completeLetterText, selectedLanguage);
    }
  };

  const handleManualSubjectChange = (nextSubject: string) => {
    if (!letter) return;
    const note = manualSnapshotCapturedRef.current
      ? undefined
      : "Before manual edit";
    manualSnapshotCapturedRef.current = true;
    onUpdateLetter({ ...letter, subject: nextSubject }, note);
  };

  const handleManualBodyChange = (nextBody: string) => {
    if (!letter) return;
    const note = manualSnapshotCapturedRef.current
      ? undefined
      : "Before manual edit";
    manualSnapshotCapturedRef.current = true;
    onUpdateLetter({ ...letter, body: nextBody }, note);
  };

  const toggleManualMode = () => {
    manualSnapshotCapturedRef.current = false;
    setIsManualEditing((prev) => !prev);
  };

  const callEditEndpoint = async (
    bodyPayload: Record<string, unknown>
  ): Promise<EditLetterResponse | null> => {
    setIsUpdating(true);
    setActionError("");
    setClarificationPrompt("");
    setFeedbackMessage("");

    try {
      const response = await fetch("/api/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
      });

      const data: unknown = await response.json();
      if (!response.ok) {
        const apiErr = data as ApiErrorPayload;
        setActionError(apiErr?.error ?? translations.apiErrors.unavailable);
        return null;
      }

      return data as EditLetterResponse;
    } catch {
      setActionError(translations.apiErrors.network);
      return null;
    } finally {
      setIsUpdating(false);
    }
  };

  const handleConfirmPendingChange = () => {
    if (!pendingConfirmation || !letter) return;
    manualSnapshotCapturedRef.current = false;
    onUpdateLetter(
      {
        subject: pendingConfirmation.proposedSubject,
        body: pendingConfirmation.proposedBody,
        missingFields: pendingConfirmation.proposedMissingFields,
        letterFormat: letter.letterFormat,
      },
      `Voice edit: ${pendingConfirmation.instruction}`
    );
    setFeedbackMessage(pendingConfirmation.description);
    setPendingConfirmation(null);
  };

  const handleVoiceCommand = async (rawCommand: string) => {
    if (!letter) return;
    const parsed = parseVoiceCommand(rawCommand);

    if (parsed.type === "undo") {
      setPendingConfirmation(null);
      setClarificationPrompt("");
      manualSnapshotCapturedRef.current = false;
      onUndoLetter();
      setFeedbackMessage(t.undo);
      return;
    }

    if (parsed.type === "read_letter") {
      handleReadLetter();
      return;
    }

    if (parsed.type === "confirm_pending" && pendingConfirmation) {
      handleConfirmPendingChange();
      return;
    }

    if (parsed.type === "cancel_pending" && pendingConfirmation) {
      setPendingConfirmation(null);
      setFeedbackMessage(translations.cancel);
      return;
    }

    const instruction =
      parsed.type === "ai_edit" ? parsed.instruction : rawCommand;

    const result = await callEditEndpoint({
      mode: "voice_command",
      language: selectedLanguage,
      confirmedTranscript,
      currentLetter: letter,
      instruction,
      confirmFactualChange: false,
    });

    if (!result) return;

    if (result.status === "needs_clarification") {
      const prompt = result.clarificationPrompt || result.summaryMessage;
      setClarificationPrompt(prompt);
      speech.speak(prompt, selectedLanguage);
      return;
    }

    if (result.status === "confirmation_required") {
      const description =
        result.pendingChangeDescription || result.summaryMessage;
      setPendingConfirmation({
        instruction,
        description,
        proposedSubject: result.subject,
        proposedBody: result.body,
        proposedMissingFields: result.missingFields,
      });
      speech.speak(description, selectedLanguage);
      return;
    }

    manualSnapshotCapturedRef.current = false;
    onUpdateLetter(
      {
        subject: result.subject,
        body: result.body,
        missingFields: result.missingFields,
        letterFormat: result.letterFormat,
      },
      `Edit: ${instruction}`
    );
    setFeedbackMessage(result.summaryMessage);
  };

  const handleConfirmMissingField = async (
    fieldLabel: string,
    fieldValue: string
  ): Promise<boolean> => {
    if (!letter) return false;
    const result = await callEditEndpoint({
      mode: "fill_missing_field",
      language: selectedLanguage,
      confirmedTranscript,
      currentLetter: letter,
      fieldLabel,
      fieldValue,
    });

    if (!result) return false;

    manualSnapshotCapturedRef.current = false;
    onUpdateLetter(
      {
        subject: result.subject,
        body: result.body,
        missingFields: result.missingFields,
        letterFormat: result.letterFormat,
      },
      `Added ${fieldLabel}`
    );
    setFeedbackMessage(result.summaryMessage);
    return true;
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(completeLetterText);
    setCopyStatus(ok ? "copied" : "failed");
    if (ok) {
      setTimeout(() => setCopyStatus("idle"), 3500);
    }
  };

  const handleDownloadTxt = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    const ok = downloadLetterTxt(
      `SwarMitra-Letter-${dateStamp}.txt`,
      completeLetterText
    );
    setDownloadFailed(!ok);
  };

  const handleDownloadWord = () => {
    if (!letter) return;
    const dateStamp = new Date().toISOString().slice(0, 10);
    const ok = downloadLetterWord(
      `SwarMitra-Letter-${dateStamp}.doc`,
      letter.subject,
      letter.body
    );
    setDownloadFailed(!ok);
  };

  const handleDownloadPdf = () => {
    if (!letter) return;
    const ok = downloadLetterPdf(letter.subject, letter.body);
    setDownloadFailed(!ok);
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
          <ActionButton variant="secondary" onClick={onBackToGuidance}>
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
            icon={<AlertTriangle className="h-5 w-5 text-[#b91c1c]" aria-hidden="true" />}
          >
            {error.code === "AI_NOT_CONFIGURED" ? (
              <p className="text-sm">
                {translations.guidanceScreen.aiConfigHint}
              </p>
            ) : null}
          </StatusBanner>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <ActionButton variant="secondary" onClick={onBackToGuidance}>
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              <span>{translations.back}</span>
            </ActionButton>
            <ActionButton variant="primary" onClick={onRetryDraft}>
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
              <span>{translations.retry}</span>
            </ActionButton>
          </div>
        </div>
      </Card>
    );
  }

  if (!letter) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <div className="space-y-6 lg:col-span-7">
        <Card>
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-navy">
                  <FileText className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>
                    {t.formatBadgeLabel}:{" "}
                    {formatLetterFormatLabel(letter.letterFormat)}
                  </span>
                </div>
                <h1 className="text-2xl font-extrabold text-navy sm:text-3xl">
                  {t.heading}
                </h1>
                <p className="text-base text-foreground-muted">{t.subtitle}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                <ActionButton
                  variant="secondary"
                  onClick={toggleManualMode}
                  className="min-h-[44px] px-4 py-2 text-sm"
                >
                  {isManualEditing ? (
                    <>
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      <span>{t.previewToggle}</span>
                    </>
                  ) : (
                    <>
                      <Edit3 className="h-4 w-4" aria-hidden="true" />
                      <span>{t.editManuallyToggle}</span>
                    </>
                  )}
                </ActionButton>

                {speech.isSupported ? (
                  <>
                    <ActionButton
                      variant={
                        speech.status === "playing" ? "secondary" : "primary"
                      }
                      disabled={speech.status === "loading"}
                      onClick={handleReadLetter}
                      className="min-h-[44px] px-4 py-2 text-sm"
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
                          <span>{t.readLetter}</span>
                        </>
                      )}
                    </ActionButton>
                    {speech.status === "loading" ||
                    speech.status === "playing" ||
                    speech.status === "paused" ? (
                      <ActionButton
                        variant="danger"
                        onClick={speech.stop}
                        className="min-h-[44px] px-3.5 py-2 text-sm"
                      >
                        <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                        <span>{translations.confirmScreen.stopSpeech}</span>
                      </ActionButton>
                    ) : null}
                  </>
                ) : null}
              </div>
            </div>

            {speech.status === "error" && speech.playbackError ? (
              <StatusBanner
                tone="warning"
                icon={<AlertTriangle className="h-5 w-5 text-[#d7a75b]" aria-hidden="true" />}
              >
                <p className="text-sm font-medium">{speech.playbackError}</p>
              </StatusBanner>
            ) : null}

            {blankCount > 0 ? (
              <StatusBanner
                tone="warning"
                icon={<AlertTriangle className="h-5 w-5 text-[#d7a75b]" aria-hidden="true" />}
              >
                <p className="font-semibold">
                  {t.blankWarningBanner} ({blankCount})
                </p>
              </StatusBanner>
            ) : null}

            {actionError ? (
              <StatusBanner
                tone="error"
                icon={<AlertTriangle className="h-5 w-5 text-[#b42318]" aria-hidden="true" />}
              >
                <p>{actionError}</p>
              </StatusBanner>
            ) : null}

            {/* Document Preview or Manual Editor */}
            {isManualEditing ? (
              <div className="space-y-4 rounded-2xl border-2 border-primary/35 bg-background p-4 sm:p-6">
                <div className="space-y-1.5">
                  <label
                    htmlFor="letter-subject-input"
                    className="block text-sm font-bold text-foreground"
                  >
                    {t.subjectLabel}
                  </label>
                  <input
                    id="letter-subject-input"
                    type="text"
                    value={letter.subject}
                    onChange={(e) => handleManualSubjectChange(e.target.value)}
                    className="w-full rounded-xl border-2 border-border bg-surface px-4 py-2.5 text-base font-semibold text-foreground focus:border-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="letter-body-textarea"
                    className="block text-sm font-bold text-foreground"
                  >
                    {t.bodyLabel}
                  </label>
                  <textarea
                    id="letter-body-textarea"
                    rows={15}
                    value={letter.body}
                    onChange={(e) => handleManualBodyChange(e.target.value)}
                    className="w-full rounded-xl border-2 border-border bg-surface p-4 font-serif text-base leading-relaxed text-foreground focus:border-primary"
                  />
                </div>
              </div>
            ) : (
              <article
                aria-label={t.bodyLabel}
                className="rounded-2xl border-2 border-border bg-[#fffefb] p-5 shadow-inner sm:p-8 space-y-4"
              >
                <div className="border-b border-border pb-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-foreground-muted">
                    {t.subjectLabel}
                  </p>
                  <p className="mt-1 text-lg font-bold text-foreground">
                    {splitBlankTokens(letter.subject).map((seg, i) =>
                      seg.isBlank ? (
                        <mark
                          key={i}
                          className="mx-0.5 inline-block rounded border border-[#d7a75b] bg-[#fdf8ee] px-1.5 py-0.5 font-mono text-sm font-bold text-[#7a5418]"
                        >
                          {seg.text}
                        </mark>
                      ) : (
                        <React.Fragment key={i}>{seg.text}</React.Fragment>
                      )
                    )}
                  </p>
                </div>

                <div className="font-serif text-base leading-relaxed text-foreground whitespace-pre-wrap">
                  {bodySegments.map((seg, i) =>
                    seg.isBlank ? (
                      <mark
                        key={i}
                        className="mx-0.5 inline-block rounded border border-[#d7a75b] bg-[#fdf8ee] px-1.5 py-0.5 font-mono text-sm font-bold text-[#7a5418]"
                      >
                        {seg.text}
                      </mark>
                    ) : (
                      <React.Fragment key={i}>{seg.text}</React.Fragment>
                    )
                  )}
                </div>
              </article>
            )}
          </div>
        </Card>
      </div>

      <div className="space-y-6 lg:col-span-5">
        {/* Voice-based Missing Information Collection */}
        <MissingFieldsPanel
          selectedLanguage={selectedLanguage}
          translations={translations}
          missingFields={letter.missingFields}
          isUpdating={isUpdating}
          onSpeakText={(txt, lang) =>
            void speech.speak(txt, lang ?? selectedLanguage)
          }
          onConfirmFieldValue={handleConfirmMissingField}
        />

        {/* Voice-based Letter Editing & Undo */}
        <VoiceEditPanel
          selectedLanguage={selectedLanguage}
          translations={translations}
          isUpdating={isUpdating}
          canUndo={editHistory.length > 0}
          undoCount={editHistory.length}
          feedbackMessage={feedbackMessage}
          clarificationPrompt={clarificationPrompt}
          pendingConfirmation={pendingConfirmation}
          onSubmitCommand={handleVoiceCommand}
          onConfirmPending={handleConfirmPendingChange}
          onCancelPending={() => setPendingConfirmation(null)}
          onUndo={() => {
            manualSnapshotCapturedRef.current = false;
            onUndoLetter();
          }}
          onReadLetter={handleReadLetter}
          onSpeakText={(txt, lang) =>
            void speech.speak(txt, lang ?? selectedLanguage)
          }
        />

        {/* Final Letter Actions */}
        <Card>
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-navy">
              {t.actionsHeading}
            </h2>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <ActionButton variant="primary" onClick={handleCopy} fullWidth>
                {copyStatus === "copied" ? (
                  <>
                    <Check className="h-5 w-5" aria-hidden="true" />
                    <span>{t.copiedSuccess}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-5 w-5" aria-hidden="true" />
                    <span>{t.copyLetter}</span>
                  </>
                )}
              </ActionButton>

              <ActionButton variant="secondary" onClick={handleDownloadWord} fullWidth>
                <FileText className="h-5 w-5" aria-hidden="true" />
                <span>{t.downloadWord}</span>
              </ActionButton>

              <ActionButton variant="secondary" onClick={handleDownloadPdf} fullWidth>
                <Printer className="h-5 w-5" aria-hidden="true" />
                <span>{t.downloadPdf}</span>
              </ActionButton>

              <ActionButton variant="secondary" onClick={handleDownloadTxt} fullWidth>
                <Download className="h-5 w-5" aria-hidden="true" />
                <span>{t.downloadTxt}</span>
              </ActionButton>

              <a
                href={whatsAppShare.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-base font-semibold text-white shadow-sm hover:bg-primary-hover"
              >
                <Share2 className="h-5 w-5" aria-hidden="true" />
                <span>{t.shareWhatsapp}</span>
              </a>

              <a
                href={gmailShare.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-navy px-4 py-3 text-base font-semibold text-white shadow-sm hover:bg-navy-hover"
              >
                <Mail className="h-5 w-5" aria-hidden="true" />
                <span>{t.shareGmail}</span>
              </a>
            </div>

            {copyStatus === "failed" ? (
              <StatusBanner tone="error">
                <p>{t.copyFailed}</p>
              </StatusBanner>
            ) : null}

            {downloadFailed ? (
              <StatusBanner tone="error">
                <p>{t.downloadFailed}</p>
              </StatusBanner>
            ) : null}

            <p className="text-xs text-foreground-muted">
              {whatsAppShare.isLong ? t.whatsappLongNote : t.whatsappOpenNote}
            </p>

            <StatusBanner
              tone="info"
              icon={<ShieldAlert className="h-5 w-5 text-primary" aria-hidden="true" />}
            >
              <p className="text-sm font-medium">{t.disclaimer}</p>
            </StatusBanner>

            <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-between">
              <ActionButton
                variant="secondary"
                onClick={() => {
                  speech.stop();
                  onBackToGuidance();
                }}
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                <span>{translations.back}</span>
              </ActionButton>

              <ActionButton
                variant="secondary"
                onClick={() => {
                  speech.stop();
                  onRequestStartOver();
                }}
              >
                <RotateCcw className="h-5 w-5" aria-hidden="true" />
                <span>{t.startNewComplaint}</span>
              </ActionButton>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
