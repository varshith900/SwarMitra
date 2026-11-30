"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { LanguageCode } from "@/types/swarmitra";

export type SpeechPlaybackStatus =
  | "idle"
  | "loading"
  | "playing"
  | "paused"
  | "error";

const EMPTY_VOICES: SpeechSynthesisVoice[] = [];
const emptySubscribe = () => () => {};

let cachedVoices: SpeechSynthesisVoice[] = EMPTY_VOICES;

function subscribeVoices(callback: () => void): () => void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return () => {};
  }
  const handleChange = () => {
    cachedVoices = window.speechSynthesis.getVoices();
    callback();
  };
  cachedVoices = window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener("voiceschanged", handleChange);
  return () => {
    window.speechSynthesis.removeEventListener("voiceschanged", handleChange);
  };
}

function getVoicesSnapshot(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return EMPTY_VOICES;
  }
  const current = window.speechSynthesis.getVoices();
  if (current.length !== cachedVoices.length) {
    cachedVoices = current;
  }
  return cachedVoices;
}

function getServerVoicesSnapshot(): SpeechSynthesisVoice[] {
  return EMPTY_VOICES;
}

function splitIntoSpeakableChunks(text: string, maxLength = 750): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return [];

  const sentences = normalized.split(/(?<=[.!?।॥\n])\s+/u);
  const chunks: string[] = [];
  let bucket = "";

  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;

    if (trimmed.length > maxLength) {
      if (bucket) {
        chunks.push(bucket);
        bucket = "";
      }
      const words = trimmed.split(/\s+/);
      let current = "";
      for (const word of words) {
        if (!current) {
          current = word;
        } else if (current.length + 1 + word.length <= maxLength) {
          current += ` ${word}`;
        } else {
          chunks.push(current);
          current = word;
        }
      }
      if (current) chunks.push(current);
      continue;
    }

    if (!bucket) {
      bucket = trimmed;
    } else if (bucket.length + 1 + trimmed.length <= maxLength) {
      bucket += ` ${trimmed}`;
    } else {
      chunks.push(bucket);
      bucket = trimmed;
    }
  }

  if (bucket) {
    chunks.push(bucket);
  }

  return chunks;
}

function selectBrowserVoice(
  voices: SpeechSynthesisVoice[],
  targetLang: LanguageCode
): { voice: SpeechSynthesisVoice | null; hasLanguageMatch: boolean } {
  if (voices.length === 0) {
    return { voice: null, hasLanguageMatch: false };
  }

  const normalizedTarget = targetLang.toLowerCase();
  const baseLang = normalizedTarget.split("-")[0];

  const exact = voices.find((v) => v.lang.toLowerCase() === normalizedTarget);
  if (exact) {
    return { voice: exact, hasLanguageMatch: true };
  }

  const baseMatch = voices.find(
    (v) =>
      v.lang.toLowerCase().startsWith(`${baseLang}-`) ||
      v.lang.toLowerCase() === baseLang
  );
  if (baseMatch) {
    return { voice: baseMatch, hasLanguageMatch: true };
  }

  if (baseLang === "en") {
    const indianEnglish = voices.find((v) => v.lang.toLowerCase() === "en-in");
    return {
      voice: indianEnglish ?? voices[0] ?? null,
      hasLanguageMatch: Boolean(indianEnglish ?? voices[0]),
    };
  }

  return { voice: null, hasLanguageMatch: false };
}

export function useSpeechSynthesis(defaultLanguage: LanguageCode) {
  const hasBrowserTts = useSyncExternalStore(
    emptySubscribe,
    () => typeof window !== "undefined" && "speechSynthesis" in window,
    () => false
  );
  const hasAudioSupport = useSyncExternalStore(
    emptySubscribe,
    () => typeof window !== "undefined" && typeof Audio !== "undefined",
    () => false
  );
  const voices = useSyncExternalStore(
    subscribeVoices,
    getVoicesSnapshot,
    getServerVoicesSnapshot
  );

  const [status, setStatus] = useState<SpeechPlaybackStatus>("idle");
  const [playbackError, setPlaybackError] = useState<string>("");

  const sessionTokenRef = useRef<number>(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioUrlCacheRef = useRef<Map<string, string>>(new Map());
  const modeRef = useRef<"audio" | "browser" | null>(null);

  // With server neural TTS (/api/tts) + browser fallback, playback is supported on all modern browsers
  const isSupported = hasAudioSupport || hasBrowserTts;

  const hasMatchingBrowserVoice = useMemo(() => {
    if (voices.length === 0) return true;
    return selectBrowserVoice(voices, defaultLanguage).hasLanguageMatch;
  }, [voices, defaultLanguage]);

  const stop = useCallback(() => {
    sessionTokenRef.current += 1;
    modeRef.current = null;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    if (activeAudioRef.current) {
      try {
        activeAudioRef.current.pause();
        activeAudioRef.current.currentTime = 0;
        activeAudioRef.current.onended = null;
        activeAudioRef.current.onerror = null;
      } catch {
        // Ignore cleanup failures
      }
      activeAudioRef.current = null;
    }

    activeUtteranceRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setStatus("idle");
  }, []);

  useEffect(() => {
    const cache = audioUrlCacheRef.current;
    return () => {
      sessionTokenRef.current += 1;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      for (const url of cache.values()) {
        URL.revokeObjectURL(url);
      }
      cache.clear();
    };
  }, []);

  const pause = useCallback(() => {
    if (modeRef.current === "audio" && activeAudioRef.current) {
      activeAudioRef.current.pause();
      setStatus("paused");
      return;
    }
    if (
      modeRef.current === "browser" &&
      typeof window !== "undefined" &&
      "speechSynthesis" in window
    ) {
      window.speechSynthesis.pause();
      setStatus("paused");
    }
  }, []);

  const resume = useCallback(() => {
    if (modeRef.current === "audio" && activeAudioRef.current) {
      void activeAudioRef.current.play().then(
        () => setStatus("playing"),
        () => setStatus("error")
      );
      return;
    }
    if (
      modeRef.current === "browser" &&
      typeof window !== "undefined" &&
      "speechSynthesis" in window
    ) {
      window.speechSynthesis.resume();
      setStatus("playing");
    }
  }, []);

  const speakWithBrowserFallback = useCallback(
    (
      chunks: string[],
      targetLang: LanguageCode,
      currentToken: number
    ): boolean => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return false;
      }
      const availableVoices =
        voices.length > 0 ? voices : window.speechSynthesis.getVoices();
      const { voice, hasLanguageMatch } = selectBrowserVoice(
        availableVoices,
        targetLang
      );

      // Never feed Telugu/Hindi/Tamil text into an English browser voice
      if (!hasLanguageMatch) {
        return false;
      }

      modeRef.current = "browser";
      setStatus("playing");

      const speakChunkAt = (index: number) => {
        if (sessionTokenRef.current !== currentToken) return;
        if (index >= chunks.length) {
          activeUtteranceRef.current = null;
          setStatus("idle");
          return;
        }

        const utterance = new SpeechSynthesisUtterance(chunks[index]);
        activeUtteranceRef.current = utterance;
        utterance.lang = voice?.lang ?? targetLang;
        if (voice) utterance.voice = voice;
        utterance.rate = 0.95;

        utterance.onend = () => {
          if (sessionTokenRef.current === currentToken) {
            speakChunkAt(index + 1);
          }
        };

        utterance.onerror = (event) => {
          if (sessionTokenRef.current !== currentToken) return;
          activeUtteranceRef.current = null;
          if (event.error === "canceled" || event.error === "interrupted") {
            setStatus("idle");
            return;
          }
          setStatus("error");
        };

        window.speechSynthesis.speak(utterance);
      };

      speakChunkAt(0);
      return true;
    },
    [voices]
  );

  const speak = useCallback(
    async (text: string, overrideLang?: LanguageCode): Promise<void> => {
      const targetLang = overrideLang ?? defaultLanguage;
      const chunks = splitIntoSpeakableChunks(text, 1200);
      if (chunks.length === 0) return;

      // Cleanly cancel any prior speech session before starting
      stop();

      const currentToken = sessionTokenRef.current;
      const controller = new AbortController();
      abortControllerRef.current = controller;
      setPlaybackError("");
      setStatus("loading");

      const fetchChunkAudioUrl = async (chunkText: string): Promise<string> => {
        const cacheKey = `${targetLang}:${chunkText}`;
        const cached = audioUrlCacheRef.current.get(cacheKey);
        if (cached) return cached;

        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: chunkText, language: targetLang }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const errPayload = (await res.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(
            errPayload?.error || "Voice synthesis service failed."
          );
        }

        const blob = await res.blob();
        const objectUrl = URL.createObjectURL(blob);
        audioUrlCacheRef.current.set(cacheKey, objectUrl);
        return objectUrl;
      };

      try {
        const playChunkIndex = async (index: number) => {
          if (sessionTokenRef.current !== currentToken) return;
          if (index >= chunks.length) {
            activeAudioRef.current = null;
            modeRef.current = null;
            setStatus("idle");
            return;
          }

          if (index === 0) {
            setStatus("loading");
          }

          const audioUrl = await fetchChunkAudioUrl(chunks[index]);
          if (sessionTokenRef.current !== currentToken) return;

          const audio = new Audio(audioUrl);
          activeAudioRef.current = audio;
          modeRef.current = "audio";

          audio.onended = () => {
            if (sessionTokenRef.current === currentToken) {
              void playChunkIndex(index + 1);
            }
          };

          audio.onerror = () => {
            if (sessionTokenRef.current !== currentToken) return;
            activeAudioRef.current = null;
            setPlaybackError("Audio playback failed in this browser.");
            setStatus("error");
          };

          try {
            await audio.play();
            if (sessionTokenRef.current === currentToken) {
              setStatus("playing");
            }
          } catch (playErr) {
            if (
              playErr instanceof DOMException &&
              playErr.name === "NotAllowedError"
            ) {
              // Browser autoplay policy blocked unprompted playback; wait cleanly for user click
              activeAudioRef.current = null;
              modeRef.current = null;
              setStatus("idle");
              return;
            }
            throw playErr;
          }
        };

        await playChunkIndex(0);
      } catch (err) {
        if (sessionTokenRef.current !== currentToken) return;
        if (err instanceof DOMException && err.name === "AbortError") {
          setStatus("idle");
          return;
        }

        // Fall back to browser SpeechSynthesis ONLY if browser has a native voice for this language
        const shortChunks = splitIntoSpeakableChunks(text, 180);
        const fallbackStarted = speakWithBrowserFallback(
          shortChunks,
          targetLang,
          currentToken
        );
        if (!fallbackStarted) {
          const message =
            err instanceof Error
              ? err.message
              : "Could not play voice response right now.";
          setPlaybackError(message);
          setStatus("error");
        }
      }
    },
    [defaultLanguage, speakWithBrowserFallback, stop]
  );

  return {
    isSupported,
    status,
    playbackError,
    hasMatchingVoice: hasMatchingBrowserVoice,
    speak,
    pause,
    resume,
    stop,
  };
}
