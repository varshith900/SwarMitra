"use client";

import React, { useCallback, useState } from "react";
import {
  Loader2,
  MessageCircle,
  Mic,
  Pause,
  Play,
  Send,
  Square,
  Volume2,
} from "lucide-react";
import type {
  ApiErrorPayload,
  FollowUpMessage,
  GuidanceResponse,
  LanguageCode,
} from "@/types/swarmitra";
import type { TranslationBundle } from "@/lib/i18n";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import type { SpeechPlaybackStatus } from "@/hooks/useSpeechSynthesis";
import { ActionButton, StatusBanner } from "@/components/ui/Primitives";

interface FollowUpChatProps {
  selectedLanguage: LanguageCode;
  translations: TranslationBundle;
  confirmedTranscript: string;
  guidance: GuidanceResponse;
  messages: FollowUpMessage[];
  autoSpeakEnabled: boolean;
  speechStatus: SpeechPlaybackStatus;
  activeSpeechId: string | null;
  onAddMessages: (newMessages: FollowUpMessage[]) => void;
  onSpeakMessage: (messageId: string, text: string) => void;
  onPauseSpeech: () => void;
  onResumeSpeech: () => void;
  onStopSpeech: () => void;
}

export function FollowUpChat({
  selectedLanguage,
  translations,
  confirmedTranscript,
  guidance,
  messages,
  autoSpeakEnabled,
  speechStatus,
  activeSpeechId,
  onAddMessages,
  onSpeakMessage,
  onPauseSpeech,
  onResumeSpeech,
  onStopSpeech,
}: FollowUpChatProps) {
  const t = translations.guidanceScreen.followUpChat;
  const [inputText, setInputText] = useState<string>("");
  const [isSending, setIsSending] = useState<boolean>(false);
  const [chatError, setChatError] = useState<string>("");

  const sendMessage = useCallback(
    async (rawText: string) => {
      const cleaned = rawText.trim();
      if (!cleaned || isSending) return;

      setChatError("");
      setIsSending(true);
      setInputText("");

      const userMsg: FollowUpMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        text: cleaned,
        timestamp: Date.now(),
      };

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            language: selectedLanguage,
            confirmedTranscript,
            guidanceSummary: {
              identifiedProblem: guidance.identifiedProblem,
              relevantOffice: guidance.relevantOffice,
              categoryLabel: guidance.categoryLabel,
            },
            history: messages.map((m) => ({ role: m.role, text: m.text })),
            message: cleaned,
          }),
        });

        const data: unknown = await res.json();
        if (!res.ok) {
          const apiErr = data as ApiErrorPayload;
          setChatError(apiErr?.error ?? translations.apiErrors.unavailable);
          setInputText(cleaned);
          return;
        }

        const replyPayload = data as { reply: string };
        const assistantMsg: FollowUpMessage = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          text: replyPayload.reply,
          timestamp: Date.now(),
        };

        onAddMessages([userMsg, assistantMsg]);

        if (autoSpeakEnabled) {
          onSpeakMessage(assistantMsg.id, assistantMsg.text);
        }
      } catch {
        setChatError(translations.apiErrors.network);
        setInputText(cleaned);
      } finally {
        setIsSending(false);
      }
    },
    [
      autoSpeakEnabled,
      confirmedTranscript,
      guidance.categoryLabel,
      guidance.identifiedProblem,
      guidance.relevantOffice,
      isSending,
      messages,
      onAddMessages,
      onSpeakMessage,
      selectedLanguage,
      translations.apiErrors.network,
      translations.apiErrors.unavailable,
    ]
  );

  const handleVoiceInput = useCallback(
    (spoken: string) => {
      const cleaned = spoken.trim();
      if (!cleaned) return;
      void sendMessage(cleaned);
    },
    [sendMessage]
  );

  const speechRec = useSpeechRecognition({
    language: selectedLanguage,
    continuous: false,
    onFinalResult: handleVoiceInput,
  });

  return (
    <div className="rounded-2xl border-2 border-primary/25 bg-primary-soft/25 p-4 sm:p-5 space-y-4">
      <div className="space-y-1">
        <h2 className="flex items-center gap-2 text-lg font-bold text-navy">
          <MessageCircle className="h-5 w-5 text-primary" aria-hidden="true" />
          <span>{t.heading}</span>
        </h2>
        <p className="text-sm text-foreground-muted">{t.subtitle}</p>
      </div>

      {/* Suggestion chips */}
      <div className="flex flex-wrap gap-2">
        {t.suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            disabled={isSending}
            onClick={() => void sendMessage(suggestion)}
            className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary-soft/50 cursor-pointer disabled:opacity-50"
          >
            {suggestion}
          </button>
        ))}
      </div>

      {/* Conversation thread */}
      {messages.length > 0 ? (
        <div
          aria-live="polite"
          className="max-h-96 space-y-3 overflow-y-auto rounded-xl border border-border bg-surface p-3.5 sm:p-4"
        >
          {messages.map((msg) => {
            const isAssistant = msg.role === "assistant";
            const isThisActive = activeSpeechId === msg.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col gap-1.5 rounded-xl p-3 ${
                  isAssistant
                    ? "border border-primary/20 bg-primary-soft/35"
                    : "ml-auto max-w-[90%] border border-border bg-background"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-navy">
                    {isAssistant ? "SwarMitra" : "You"}
                  </span>

                  {isAssistant ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isThisActive && speechStatus === "loading"}
                        onClick={() => {
                          if (isThisActive && speechStatus === "playing") {
                            onPauseSpeech();
                          } else if (isThisActive && speechStatus === "paused") {
                            onResumeSpeech();
                          } else {
                            onSpeakMessage(msg.id, msg.text);
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-navy px-2.5 py-1 text-xs font-semibold text-white hover:bg-navy-hover cursor-pointer disabled:opacity-50"
                      >
                        {isThisActive && speechStatus === "loading" ? (
                          <Loader2
                            className="h-3.5 w-3.5 animate-spin"
                            aria-hidden="true"
                          />
                        ) : isThisActive && speechStatus === "playing" ? (
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : isThisActive && speechStatus === "paused" ? (
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {isThisActive && speechStatus === "loading"
                            ? "..."
                            : isThisActive && speechStatus === "playing"
                              ? translations.confirmScreen.pauseSpeech
                              : isThisActive && speechStatus === "paused"
                                ? translations.confirmScreen.resumeSpeech
                                : t.listenReply}
                        </span>
                      </button>

                      {isThisActive &&
                      (speechStatus === "loading" ||
                        speechStatus === "playing" ||
                        speechStatus === "paused") ? (
                        <button
                          type="button"
                          onClick={onStopSpeech}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#b42318] px-2 py-1 text-xs font-semibold text-white hover:bg-[#912018] cursor-pointer"
                        >
                          <Square
                            className="h-3 w-3 fill-current"
                            aria-hidden="true"
                          />
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
                <p className="text-sm sm:text-base text-foreground whitespace-pre-wrap">
                  {msg.text}
                </p>
              </div>
            );
          })}
        </div>
      ) : null}

      {isSending ? (
        <div
          role="status"
          className="flex items-center gap-2 text-sm font-semibold text-primary"
        >
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>{t.thinkingStatus}</span>
        </div>
      ) : null}

      {chatError ? (
        <StatusBanner tone="error">
          <p className="text-sm">{chatError}</p>
        </StatusBanner>
      ) : null}

      {/* Voice + text follow-up input */}
      <div className="space-y-2.5">
        <input
          type="text"
          value={inputText}
          disabled={isSending}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && inputText.trim()) {
              e.preventDefault();
              void sendMessage(inputText);
            }
          }}
          placeholder={t.typePlaceholder}
          className="min-h-[48px] w-full min-w-0 rounded-xl border-2 border-border bg-surface px-4 py-2.5 text-base text-foreground focus:border-primary"
        />

        {speechRec.interimTranscript ? (
          <p className="text-sm italic text-foreground-muted">
            {speechRec.interimTranscript}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-2.5">
          {speechRec.isSupported ? (
            <ActionButton
              variant={speechRec.isListening ? "danger" : "primary"}
              disabled={isSending}
              onClick={() => {
                onStopSpeech();
                if (speechRec.isListening) {
                  speechRec.stopListening();
                } else {
                  speechRec.startListening(selectedLanguage);
                }
              }}
              className="flex-1 min-w-[160px]"
            >
              {speechRec.isListening ? (
                <>
                  <Square
                    className="h-4 w-4 fill-current"
                    aria-hidden="true"
                  />
                  <span>{t.stopSpeaking}</span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" aria-hidden="true" />
                  <span>{t.speakQuestion}</span>
                </>
              )}
            </ActionButton>
          ) : null}

          <ActionButton
            variant="accent"
            disabled={!inputText.trim() || isSending}
            onClick={() => void sendMessage(inputText)}
            className="flex-1 min-w-[140px]"
          >
            {isSending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{t.sendButton}</span>
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
