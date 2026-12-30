"use client";

import {
  AlertCircle,
  Pause,
  Play,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import {
  NARRATION_LANGUAGES,
  NARRATION_UI_COPY,
  type NarrationAvailability,
  type NarrationLanguage,
  type NarrationSegment,
  type NarrationStatus,
} from "./narration";

export interface NarrationBarProps {
  segments: readonly NarrationSegment[];
  language: NarrationLanguage;
  onLanguageChange?: (lang: NarrationLanguage) => void;
  status: NarrationStatus;
  availability: Record<NarrationLanguage, NarrationAvailability>;
  voiceName?: string | null;
  activeSegmentLabel?: string | null;
  onPlay: (segments: readonly NarrationSegment[], lang?: NarrationLanguage) => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onReadAlong?: (segments: readonly NarrationSegment[]) => void;
  compact?: boolean;
  showLanguageSelector?: boolean;
  label?: string;
}

export function NarrationBar({
  segments,
  language,
  onLanguageChange,
  status,
  availability,
  voiceName,
  activeSegmentLabel,
  onPlay,
  onPause,
  onResume,
  onStop,
  onReadAlong,
  compact = false,
  showLanguageSelector = true,
  label,
}: NarrationBarProps) {
  const copy = NARRATION_UI_COPY[language];
  const currentLangMeta =
    NARRATION_LANGUAGES.find((item) => item.code === language) ??
    NARRATION_LANGUAGES[0];
  const currentAvailability = availability[language];
  const isPlaying = status === "playing";
  const isPaused = status === "paused";
  const isReadAlong = status === "read-along";
  const isBusy = isPlaying || isPaused || isReadAlong;

  const missingOrUnsupported =
    status === "missing-voice" ||
    status === "unsupported" ||
    currentAvailability === "missing-voice" ||
    currentAvailability === "unsupported";

  const showWarningBox =
    status === "missing-voice" ||
    status === "unsupported" ||
    status === "error" ||
    (!compact && currentAvailability === "missing-voice");

  return (
    <div
      className={`rounded-2xl border transition-colors ${
        isBusy
          ? "border-[#5C3156]/45 bg-gradient-to-r from-[#F9ECEA]/85 via-[#FFFDFC] to-[#F7DFE3]/65"
          : "border-[#E7D3E6] bg-[#FAF4F2]/90"
      } ${compact ? "p-2.5 sm:p-3" : "p-3.5 sm:p-4"}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {!isPlaying && !isPaused && !isReadAlong && (
            <button
              type="button"
              onClick={() => onPlay(segments, language)}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-[#5C3156] px-4 py-2 text-xs font-semibold text-[#FFFDFE] shadow-xs transition-colors hover:bg-[#4C1E44] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C3156] focus-visible:ring-offset-2"
            >
              <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{label ?? copy.listen}</span>
            </button>
          )}

          {isPlaying && (
            <button
              type="button"
              onClick={onPause}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-[#8A4A7B] px-4 py-2 text-xs font-semibold text-[#FFFDFE] shadow-xs transition-colors hover:bg-[#4C1E44] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B]"
            >
              <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{copy.pause}</span>
            </button>
          )}

          {isPaused && (
            <button
              type="button"
              onClick={onResume}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-[#5C3156] px-4 py-2 text-xs font-semibold text-[#FFFDFE] shadow-xs transition-colors hover:bg-[#4C1E44] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C3156]"
            >
              <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{copy.resume}</span>
            </button>
          )}

          {isBusy && (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#E7D3E6] bg-[#FFFDFC] px-3.5 py-2 text-xs font-semibold text-[#4C1E44] transition-colors hover:bg-[#F7E6E7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A4A7B]"
            >
              <Square className="h-3 w-3 shrink-0 fill-current text-[#8A4A7B]" aria-hidden="true" />
              <span>{copy.stop}</span>
            </button>
          )}

          {!isBusy && missingOrUnsupported && onReadAlong && (
            <button
              type="button"
              onClick={() => onReadAlong(segments)}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#C996BC]/70 bg-[#FFFDFC] px-3.5 py-2 text-xs font-semibold text-[#5C3156] transition-colors hover:bg-[#F7DFE3]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C3156]"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#8A4A7B]" aria-hidden="true" />
              <span>{copy.readAlong}</span>
            </button>
          )}

          {isBusy && (
            <span
              aria-live="polite"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C996BC]/60 bg-[#FFFDFC] px-3 py-1 text-[11px] font-semibold text-[#5C3156]"
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  isPlaying || isReadAlong
                    ? "animate-pulse bg-[#8A4A7B]"
                    : "bg-[#6B5368]"
                }`}
              />
              {isPlaying
                ? copy.narrating
                : isPaused
                  ? copy.pausedLabel
                  : copy.readingAlong}
              {activeSegmentLabel ? ` · ${activeSegmentLabel}` : ""}
            </span>
          )}
        </div>

        {showLanguageSelector && onLanguageChange && (
          <div
            role="group"
            aria-label={copy.languageLabel}
            className="flex flex-wrap items-center gap-1.5"
          >
            {NARRATION_LANGUAGES.map((lang) => {
              const active = language === lang.code;
              const available = availability[lang.code] === "available";
              return (
                <button
                  key={lang.code}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onLanguageChange(lang.code)}
                  className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C3156] ${
                    active
                      ? "border-[#5C3156] bg-[#F7DFE3]/70 text-[#4C1E44]"
                      : "border-[#E7D3E6] bg-[#FFFDFC] text-[#6B5368] hover:border-[#8A4A7B]/50 hover:text-[#4C1E44]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      available ? "bg-[#8A4A7B]" : "bg-[#C996BC]/70"
                    }`}
                  />
                  <span>{lang.nativeName}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {!compact && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B5368]">
          <span>{copy.audioOnlyNote}</span>
          {currentAvailability === "available" && voiceName && (
            <span className="truncate font-medium text-[#5C3156]">
              {copy.voiceReady} · {voiceName}
            </span>
          )}
        </div>
      )}

      {showWarningBox && (
        <p
          role="status"
          aria-live="polite"
          className="mt-2.5 flex items-start gap-2 rounded-xl border border-[#C996BC]/55 bg-[#FFFDFC]/95 px-3 py-2 text-[11px] leading-relaxed text-[#4C1E44]"
        >
          <AlertCircle
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8A4A7B]"
            aria-hidden="true"
          />
          <span>
            {status === "unsupported"
              ? copy.browserUnsupported
              : status === "error"
                ? copy.errorMessage
                : copy.voiceMissing(currentLangMeta.englishName)}
          </span>
        </p>
      )}
    </div>
  );
}
