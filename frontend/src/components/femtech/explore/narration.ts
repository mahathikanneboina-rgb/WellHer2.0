"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { ExploreLanguageCode } from "@/types/femtech";

export type NarrationLanguage = "en" | "te" | "hi";

export type NarrationAvailability = "available" | "missing-voice" | "unsupported";

export type NarrationStatus =
  | "idle"
  | "playing"
  | "paused"
  | "read-along"
  | "missing-voice"
  | "unsupported"
  | "error";

export interface NarrationSegment {
  id: string;
  label?: string;
  text: string;
}

export interface NarrationLanguageMeta {
  code: NarrationLanguage;
  nativeName: string;
  englishName: string;
  bcp47: string;
}

export const NARRATION_LANGUAGES: readonly NarrationLanguageMeta[] = [
  {
    code: "en",
    nativeName: "English",
    englishName: "English",
    bcp47: "en-IN",
  },
  {
    code: "te",
    nativeName: "తెలుగు",
    englishName: "Telugu",
    bcp47: "te-IN",
  },
  {
    code: "hi",
    nativeName: "हिन्दी",
    englishName: "Hindi",
    bcp47: "hi-IN",
  },
];

export const NARRATION_UI_COPY: Record<
  NarrationLanguage,
  {
    listen: string;
    pause: string;
    resume: string;
    stop: string;
    readAlong: string;
    narrating: string;
    pausedLabel: string;
    readingAlong: string;
    audioOnlyNote: string;
    voiceReady: string;
    voiceMissing: (langName: string) => string;
    browserUnsupported: string;
    errorMessage: string;
    languageLabel: string;
    nowReading: string;
  }
> = {
  en: {
    listen: "Listen",
    pause: "Pause",
    resume: "Resume",
    stop: "Stop",
    readAlong: "Highlight guide",
    narrating: "Narrating audio",
    pausedLabel: "Paused",
    readingAlong: "Read-along highlight (no audio)",
    audioOnlyNote: "Audio only · browser voice",
    voiceReady: "Voice ready",
    voiceMissing: (langName) =>
      `No ${langName} voice is installed in this browser yet. Audio cannot play in ${langName} without an OS voice pack or a connected server-side AI TTS service.`,
    browserUnsupported:
      "Your browser does not support Web Speech narration. You can still use the visual read-along highlight.",
    errorMessage: "Audio narration stopped because the browser could not play this voice.",
    languageLabel: "Narration language",
    nowReading: "Now reading",
  },
  te: {
    listen: "వినండి",
    pause: "ఆపండి",
    resume: "కొనసాగించండి",
    stop: "ముగించండి",
    readAlong: "చదువుతూ హైలైట్ చేయండి",
    narrating: "ఆడియో పఠనం జరుగుతోంది",
    pausedLabel: "ఆపబడింది",
    readingAlong: "దృశ్య హైలైట్ (ఆడియో లేదు)",
    audioOnlyNote: "ఆడియో మాత్రమే · బ్రౌజర్ వాయిస్",
    voiceReady: "వాయిస్ సిద్ధంగా ఉంది",
    voiceMissing: (langName) =>
      `ఈ బ్రౌజర్‌లో ${langName} వాయిస్ ఇంకా ఇన్‌స్టాల్ కాలేదు. పరికర వాయిస్ ప్యాక్ లేదా సర్వర్-సైడ్ AI TTS సేవ లేకుండా ${langName} ఆడియో ప్లే కాదు.`,
    browserUnsupported:
      "ఈ బ్రౌజర్‌లో Web Speech ఆడియో పఠనం అందుబాటులో లేదు. దృశ్య హైలైట్ ద్వారా చదువుకోవచ్చు.",
    errorMessage: "బ్రౌజర్ ఈ వాయిస్‌ను ప్లే చేయలేకపోయింది, ఆడియో పఠనం ఆగింది.",
    languageLabel: "వాయిస్ భాష",
    nowReading: "ఇప్పుడు చదువుతున్నది",
  },
  hi: {
    listen: "सुनें",
    pause: "रोकें",
    resume: "जारी रखें",
    stop: "बंद करें",
    readAlong: "साथ पढ़ें (हाइलाइट)",
    narrating: "ऑडियो वाचन चालू है",
    pausedLabel: "रुका हुआ",
    readingAlong: "हाइलाइट मोड (ऑडियो नहीं)",
    audioOnlyNote: "केवल ऑडियो · ब्राउज़र वॉइस",
    voiceReady: "वॉइस उपलब्ध है",
    voiceMissing: (langName) =>
      `इस ब्राउज़र में ${langName} वॉइस इंस्टॉल नहीं है। डिवाइस वॉइस पैक या सर्वर-साइड AI TTS सेवा के बिना ${langName} ऑडियो नहीं चल सकता।`,
    browserUnsupported:
      "यह ब्राउज़र Web Speech ऑडियो वाचन का समर्थन नहीं करता। आप दृश्य हाइलाइट मोड के साथ पढ़ सकते हैं।",
    errorMessage: "ब्राउज़र इस वॉइस को चला नहीं पाया, ऑडियो वाचन रुक गया।",
    languageLabel: "वाचन भाषा",
    nowReading: "अभी पढ़ा जा रहा है",
  },
};

export function toNarrationLanguage(
  code: ExploreLanguageCode | NarrationLanguage
): NarrationLanguage {
  if (code === "te" || code === "hi") return code;
  return "en";
}

/**
 * Clean provider interface so a future server-side AI TTS route
 * (e.g., `/api/femtech/tts` returning audio bytes without exposing keys
 * in frontend code) can replace or augment browser speech synthesis.
 */
export interface NarrationProvider {
  readonly id: "web-speech" | "server-tts";
  isSupported(): boolean;
  isSpeaking(): boolean;
  isPaused(): boolean;
  getVoiceForLanguage(lang: NarrationLanguage): SpeechSynthesisVoice | null;
  getAvailability(lang: NarrationLanguage): NarrationAvailability;
  speak(params: {
    segments: readonly NarrationSegment[];
    language: NarrationLanguage;
    onSegmentStart: (segment: NarrationSegment, index: number) => void;
    onEnd: () => void;
    onError: (reason: "missing-voice" | "unsupported" | "error") => void;
  }): void;
  pause(): void;
  resume(): void;
  stop(): void;
}

const ENGLISH_VOICE_PRIORITY = ["en-in", "en-gb", "en-us"];

function normalizeVoiceLang(lang: string): string {
  return lang.toLowerCase().replace(/_/g, "-");
}

function normalizeSpeechText(text: string): string {
  return text
    .replace(/\s*—\s*/g, ", ")
    .replace(/\s*–\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

function scoreMatchingVoice(
  voice: SpeechSynthesisVoice,
  language: NarrationLanguage
): number {
  const norm = normalizeVoiceLang(voice.lang);
  const name = voice.name.toLowerCase();

  let score = 0;

  // Prefer natural / neural / Google voices for smooth, human-like pacing.
  if (name.includes("natural") || name.includes("neural")) score += 120;
  else if (name.includes("google")) score += 95;
  if (name.includes("online")) score += 35;
  if (name.includes("microsoft")) score += 15;
  if (name.includes("enhanced") || name.includes("premium")) score += 50;

  if (language === "en") {
    const exactIdx = ENGLISH_VOICE_PRIORITY.indexOf(norm);
    if (exactIdx !== -1) score += 40 - exactIdx * 8;
    else if (norm.startsWith("en-")) score += 12;
  } else {
    if (norm === `${language}-in`) score += 40;
    else if (norm.startsWith(`${language}-`)) score += 20;
    else if (norm === language) score += 15;
  }

  return score;
}

function findMatchingBrowserVoice(
  voices: readonly SpeechSynthesisVoice[],
  language: NarrationLanguage
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;

  let candidates: SpeechSynthesisVoice[];
  if (language === "en") {
    candidates = voices.filter((v) => {
      const norm = normalizeVoiceLang(v.lang);
      return norm === "en" || norm.startsWith("en-");
    });
  } else {
    const nameToken = language === "te" ? "telugu" : "hindi";
    candidates = voices.filter((v) => {
      const norm = normalizeVoiceLang(v.lang);
      return (
        norm === language ||
        norm.startsWith(`${language}-`) ||
        v.name.toLowerCase().includes(nameToken)
      );
    });
  }

  if (candidates.length === 0) return null;

  let best = candidates[0];
  let bestScore = scoreMatchingVoice(best, language);
  for (let i = 1; i < candidates.length; i++) {
    const candidate = candidates[i];
    const score = scoreMatchingVoice(candidate, language);
    if (score > bestScore) {
      best = candidate;
      bestScore = score;
    }
  }
  return best;
}

let activeStopListener: (() => void) | null = null;
let activeOwnerToken: string | null = null;

function claimActiveNarration(ownerToken: string, stopFn: () => void) {
  if (activeOwnerToken && activeOwnerToken !== ownerToken) {
    activeStopListener?.();
  }
  activeOwnerToken = ownerToken;
  activeStopListener = stopFn;
}

function releaseActiveNarration(ownerToken: string) {
  if (activeOwnerToken === ownerToken) {
    activeOwnerToken = null;
    activeStopListener = null;
  }
}

export function createWebSpeechNarrationProvider(): NarrationProvider {
  let runToken = 0;
  let pendingStartTimer: number | null = null;

  const isSupported = () =>
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance !== "undefined";

  const isSpeaking = () =>
    isSupported() &&
    (window.speechSynthesis.speaking || window.speechSynthesis.pending);

  const isPaused = () => isSupported() && window.speechSynthesis.paused;

  const getVoiceForLanguage = (language: NarrationLanguage) => {
    if (!isSupported()) return null;
    const voices = window.speechSynthesis.getVoices();
    return findMatchingBrowserVoice(voices, language);
  };

  const getAvailability = (language: NarrationLanguage): NarrationAvailability => {
    if (!isSupported()) return "unsupported";
    return getVoiceForLanguage(language) ? "available" : "missing-voice";
  };

  const clearPendingStart = () => {
    if (pendingStartTimer !== null) {
      window.clearTimeout(pendingStartTimer);
      pendingStartTimer = null;
    }
  };

  const stop = () => {
    runToken += 1;
    clearPendingStart();
    if (isSupported()) {
      window.speechSynthesis.cancel();
    }
  };

  const pause = () => {
    if (
      isSupported() &&
      window.speechSynthesis.speaking &&
      !window.speechSynthesis.paused
    ) {
      window.speechSynthesis.pause();
    }
  };

  const resume = () => {
    if (isSupported() && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
  };

  const speak: NarrationProvider["speak"] = ({
    segments,
    language,
    onSegmentStart,
    onEnd,
    onError,
  }) => {
    if (!isSupported()) {
      onError("unsupported");
      return;
    }

    const playable = segments
      .map((segment) => ({
        ...segment,
        text: normalizeSpeechText(segment.text),
      }))
      .filter((segment) => segment.text.length > 0);

    if (playable.length === 0) {
      onEnd();
      return;
    }

    const voice = getVoiceForLanguage(language);
    if (!voice) {
      onError("missing-voice");
      return;
    }

    const synth = window.speechSynthesis;
    const needsCancelFlush = synth.speaking || synth.pending;

    stop();
    const myRun = runToken;
    const bcp47 =
      NARRATION_LANGUAGES.find((item) => item.code === language)?.bcp47 ??
      voice.lang;

    const rate =
      language === "en" ? 0.98 : language === "hi" ? 0.95 : 0.94;

    const enqueueAll = () => {
      if (myRun !== runToken) return;

      let lastStartedIndex = -1;
      let finished = false;

      const notifyStart = (idx: number) => {
        if (myRun !== runToken || finished || idx <= lastStartedIndex) return;
        const segment = playable[idx];
        if (!segment) return;
        lastStartedIndex = idx;
        onSegmentStart(segment, idx);
      };

      // Queue all scene segments upfront so the browser pipelines them smoothly
      // without the JS event-loop silence gap between utterances.
      playable.forEach((segment, index) => {
        const utterance = new SpeechSynthesisUtterance(segment.text);
        utterance.voice = voice;
        utterance.lang = voice.lang || bcp47;
        utterance.rate = rate;
        utterance.pitch = 1;
        utterance.volume = 1;

        utterance.onstart = () => {
          notifyStart(index);
        };

        utterance.onend = () => {
          if (myRun !== runToken || finished) return;
          if (index + 1 < playable.length) {
            // Safety sync in case a browser voice skips `onstart` on a queued item.
            notifyStart(index + 1);
          } else {
            finished = true;
            onEnd();
          }
        };

        utterance.onerror = (event) => {
          if (myRun !== runToken || finished) return;
          if (event.error === "canceled" || event.error === "interrupted") {
            return;
          }
          finished = true;
          onError("error");
        };

        synth.speak(utterance);
      });

      // Immediately sync the first subtitle even before `onstart` ticks asynchronously.
      notifyStart(0);
    };

    if (needsCancelFlush) {
      // Small flush delay avoids Chromium/Edge swallowing the first utterance right after cancel().
      pendingStartTimer = window.setTimeout(() => {
        pendingStartTimer = null;
        enqueueAll();
      }, 45);
    } else {
      enqueueAll();
    }
  };

  return {
    id: "web-speech",
    isSupported,
    isSpeaking,
    isPaused,
    getVoiceForLanguage,
    getAvailability,
    speak,
    pause,
    resume,
    stop,
  };
}

export interface AvailabilityMap {
  en: NarrationAvailability;
  te: NarrationAvailability;
  hi: NarrationAvailability;
}

export interface VoiceNameMap {
  en: string | null;
  te: string | null;
  hi: string | null;
}

function readBrowserVoiceSnapshot(): {
  availability: AvailabilityMap;
  voiceNames: VoiceNameMap;
} {
  const provider = createWebSpeechNarrationProvider();
  if (!provider.isSupported()) {
    return {
      availability: {
        en: "unsupported",
        te: "unsupported",
        hi: "unsupported",
      },
      voiceNames: { en: null, te: null, hi: null },
    };
  }

  const enVoice = provider.getVoiceForLanguage("en");
  const teVoice = provider.getVoiceForLanguage("te");
  const hiVoice = provider.getVoiceForLanguage("hi");

  return {
    availability: {
      en: enVoice ? "available" : "missing-voice",
      te: teVoice ? "available" : "missing-voice",
      hi: hiVoice ? "available" : "missing-voice",
    },
    voiceNames: {
      en: enVoice?.name ?? null,
      te: teVoice?.name ?? null,
      hi: hiVoice?.name ?? null,
    },
  };
}

export function useVoiceNarration(defaultLanguage: NarrationLanguage = "en") {
  const ownerToken = useId();
  const providerRef = useRef<NarrationProvider | null>(null);
  const readAlongTimerRef = useRef<number | null>(null);

  const getProvider = useCallback(() => {
    if (providerRef.current === null) {
      providerRef.current = createWebSpeechNarrationProvider();
    }
    return providerRef.current;
  }, []);

  const [selectedLanguage, setSelectedLanguage] =
    useState<NarrationLanguage>(defaultLanguage);
  const [status, setStatus] = useState<NarrationStatus>("idle");
  const [activeSegmentId, setActiveSegmentId] = useState<string | null>(null);
  const [activeSegmentLabel, setActiveSegmentLabel] = useState<string | null>(
    null
  );
  const [availability, setAvailability] = useState<AvailabilityMap>({
    en: "unsupported",
    te: "unsupported",
    hi: "unsupported",
  });
  const [voiceNames, setVoiceNames] = useState<VoiceNameMap>({
    en: null,
    te: null,
    hi: null,
  });

  const clearReadAlongTimer = useCallback(() => {
    if (readAlongTimerRef.current !== null) {
      window.clearTimeout(readAlongTimerRef.current);
      readAlongTimerRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    clearReadAlongTimer();
    providerRef.current?.stop();
    releaseActiveNarration(ownerToken);
    setStatus("idle");
    setActiveSegmentId(null);
    setActiveSegmentLabel(null);
  }, [clearReadAlongTimer, ownerToken]);

  // Keep voice availability synced as browsers load voices asynchronously.
  useEffect(() => {
    const refreshVoices = () => {
      const snapshot = readBrowserVoiceSnapshot();
      setAvailability(snapshot.availability);
      setVoiceNames(snapshot.voiceNames);
    };

    refreshVoices();

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
      const timer = window.setTimeout(refreshVoices, 350);
      return () => {
        window.clearTimeout(timer);
        window.speechSynthesis.removeEventListener(
          "voiceschanged",
          refreshVoices
        );
      };
    }

    return undefined;
  }, []);

  // Stop any narration on unmount so audio never leaks across routes.
  useEffect(() => {
    return () => {
      if (readAlongTimerRef.current !== null) {
        window.clearTimeout(readAlongTimerRef.current);
      }
      if (activeOwnerToken === ownerToken) {
        providerRef.current?.stop();
        releaseActiveNarration(ownerToken);
      }
    };
  }, [ownerToken]);

  const changeLanguage = useCallback(
    (next: NarrationLanguage) => {
      setSelectedLanguage(next);
      stop();
    },
    [stop]
  );

  const play = useCallback(
    (
      segments: readonly NarrationSegment[],
      langOverride?: NarrationLanguage,
      callbacks?: {
        onSegmentStart?: (segment: NarrationSegment, index: number) => void;
        onComplete?: () => void;
        onError?: (reason: "missing-voice" | "unsupported" | "error") => void;
      }
    ) => {
      const lang = langOverride ?? selectedLanguage;
      const provider = getProvider();

      clearReadAlongTimer();
      claimActiveNarration(ownerToken, stop);

      const currentAvailability = provider.getAvailability(lang);
      if (currentAvailability === "unsupported") {
        setStatus("unsupported");
        setActiveSegmentId(null);
        setActiveSegmentLabel(null);
        callbacks?.onError?.("unsupported");
        return;
      }

      if (currentAvailability === "missing-voice") {
        setStatus("missing-voice");
        setActiveSegmentId(null);
        setActiveSegmentLabel(null);
        callbacks?.onError?.("missing-voice");
        return;
      }

      setStatus("playing");
      provider.speak({
        segments,
        language: lang,
        onSegmentStart: (segment, index) => {
          setStatus("playing");
          setActiveSegmentId(segment.id);
          setActiveSegmentLabel(segment.label ?? null);
          callbacks?.onSegmentStart?.(segment, index);
        },
        onEnd: () => {
          releaseActiveNarration(ownerToken);
          setStatus("idle");
          setActiveSegmentId(null);
          setActiveSegmentLabel(null);
          callbacks?.onComplete?.();
        },
        onError: (reason) => {
          releaseActiveNarration(ownerToken);
          setActiveSegmentId(null);
          setActiveSegmentLabel(null);
          if (reason === "missing-voice") setStatus("missing-voice");
          else if (reason === "unsupported") setStatus("unsupported");
          else setStatus("error");
          callbacks?.onError?.(reason);
        },
      });
    },
    [clearReadAlongTimer, getProvider, ownerToken, selectedLanguage, stop]
  );

  const startReadAlong = useCallback(
    (segments: readonly NarrationSegment[]) => {
      const playable = segments.filter((segment) => segment.text.trim().length > 0);
      if (playable.length === 0) return;

      clearReadAlongTimer();
      providerRef.current?.stop();
      claimActiveNarration(ownerToken, stop);
      setStatus("read-along");

      const advance = (index: number) => {
        const segment = playable[index];
        if (!segment) {
          releaseActiveNarration(ownerToken);
          setStatus("idle");
          setActiveSegmentId(null);
          setActiveSegmentLabel(null);
          return;
        }
        setActiveSegmentId(segment.id);
        setActiveSegmentLabel(segment.label ?? null);
        const durationMs = Math.min(
          9000,
          Math.max(3200, segment.text.length * 42)
        );
        readAlongTimerRef.current = window.setTimeout(
          () => advance(index + 1),
          durationMs
        );
      };

      advance(0);
    },
    [clearReadAlongTimer, ownerToken, stop]
  );

  const pause = useCallback(() => {
    const provider = providerRef.current;
    if (provider && (provider.isSpeaking() || status === "playing")) {
      provider.pause();
      setStatus("paused");
    }
  }, [status]);

  const resume = useCallback(() => {
    const provider = providerRef.current;
    if (provider && (provider.isPaused() || status === "paused")) {
      provider.resume();
      setStatus("playing");
    }
  }, [status]);

  const isPaused = useCallback(() => providerRef.current?.isPaused() ?? false, []);
  const isSpeaking = useCallback(
    () => providerRef.current?.isSpeaking() ?? false,
    []
  );

  return {
    selectedLanguage,
    setSelectedLanguage: changeLanguage,
    syncLanguageSilently: setSelectedLanguage,
    status,
    activeSegmentId,
    activeSegmentLabel,
    availability,
    voiceNames,
    play,
    pause,
    resume,
    stop,
    isPaused,
    isSpeaking,
    startReadAlong,
  };
}
