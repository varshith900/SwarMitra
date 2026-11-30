"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { LanguageCode } from "@/types/swarmitra";

export type SpeechRecognitionStatus =
  | "idle"
  | "listening"
  | "stopping"
  | "error";

export type SpeechRecognitionErrorKind =
  | "unsupported"
  | "permission-denied"
  | "no-speech"
  | "audio-capture"
  | "network"
  | "aborted"
  | "unknown";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
  message?: string;
}

interface SpeechRecognitionInstanceLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: ((ev: Event) => void) | null;
  onend: ((ev: Event) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstanceLike;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") {
    return null;
  }
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function mapSpeechError(errorCode: string): SpeechRecognitionErrorKind {
  switch (errorCode) {
    case "not-allowed":
    case "service-not-allowed":
      return "permission-denied";
    case "no-speech":
      return "no-speech";
    case "audio-capture":
      return "audio-capture";
    case "network":
      return "network";
    case "aborted":
      return "aborted";
    default:
      return "unknown";
  }
}

const emptySubscribe = () => () => {};

export interface UseSpeechRecognitionOptions {
  language: LanguageCode;
  continuous?: boolean;
  onFinalResult: (finalText: string) => void;
}

export function useSpeechRecognition({
  language,
  continuous = true,
  onFinalResult,
}: UseSpeechRecognitionOptions) {
  const isSupported = useSyncExternalStore(
    emptySubscribe,
    () => getSpeechRecognitionConstructor() !== null,
    () => false
  );
  const isSecure = useSyncExternalStore(
    emptySubscribe,
    () => (typeof window !== "undefined" ? window.isSecureContext : true),
    () => true
  );

  const [status, setStatus] = useState<SpeechRecognitionStatus>("idle");
  const [interimTranscript, setInterimTranscript] = useState<string>("");
  const [errorKind, setErrorKind] =
    useState<SpeechRecognitionErrorKind | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const onFinalResultRef = useRef(onFinalResult);
  const processedFinalIndexRef = useRef<number>(-1);
  const manualStopRef = useRef<boolean>(false);

  useEffect(() => {
    onFinalResultRef.current = onFinalResult;
  }, [onFinalResult]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore cleanup errors on already-stopped instances
        }
        recognitionRef.current = null;
      }
    };
  }, []);

  const stopListening = useCallback(() => {
    manualStopRef.current = true;
    const instance = recognitionRef.current;
    if (!instance) {
      setStatus("idle");
      setInterimTranscript("");
      return;
    }
    setStatus("stopping");
    try {
      instance.stop();
    } catch {
      setStatus("idle");
      setInterimTranscript("");
    }
  }, []);

  const clearError = useCallback(() => {
    setErrorKind(null);
    if (status === "error") {
      setStatus("idle");
    }
  }, [status]);

  const startListening = useCallback(
    (overrideLang?: LanguageCode) => {
      const ctor = getSpeechRecognitionConstructor();
      if (!ctor) {
        setErrorKind("unsupported");
        setStatus("error");
        return;
      }

      if (typeof window !== "undefined" && !window.isSecureContext) {
        setErrorKind("permission-denied");
        setStatus("error");
        return;
      }

      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore abort failure
        }
        recognitionRef.current = null;
      }

      manualStopRef.current = false;
      processedFinalIndexRef.current = -1;
      setErrorKind(null);
      setInterimTranscript("");

      try {
        const recognition = new ctor();
        recognition.lang = overrideLang ?? language;
        recognition.continuous = continuous;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
          setStatus("listening");
          setErrorKind(null);
        };

        recognition.onresult = (event: SpeechRecognitionEventLike) => {
          let interim = "";
          const newlyFinalized: string[] = [];

          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const result = event.results[i];
            const transcriptPiece = result[0]?.transcript ?? "";
            if (!transcriptPiece) continue;

            if (result.isFinal) {
              if (i > processedFinalIndexRef.current) {
                processedFinalIndexRef.current = i;
                newlyFinalized.push(transcriptPiece.trim());
              }
            } else {
              interim += transcriptPiece;
            }
          }

          setInterimTranscript(interim.trim());

          if (newlyFinalized.length > 0) {
            const combined = newlyFinalized.filter(Boolean).join(" ").trim();
            if (combined) {
              onFinalResultRef.current(combined);
            }
          }
        };

        recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
          const mapped = mapSpeechError(event.error);
          if (mapped === "aborted" && manualStopRef.current) {
            setErrorKind(null);
            setStatus("idle");
            return;
          }
          setErrorKind(mapped);
          setStatus("error");
          setInterimTranscript("");
        };

        recognition.onend = () => {
          recognitionRef.current = null;
          setInterimTranscript("");
          setStatus((prev) => (prev === "error" ? "error" : "idle"));
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch {
        setErrorKind("unknown");
        setStatus("error");
        recognitionRef.current = null;
      }
    },
    [continuous, language]
  );

  return {
    isSupported,
    isSecure,
    status,
    isListening: status === "listening",
    interimTranscript,
    errorKind,
    startListening,
    stopListening,
    clearError,
  };
}
