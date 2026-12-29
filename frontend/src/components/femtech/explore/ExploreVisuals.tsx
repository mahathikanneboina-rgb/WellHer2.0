"use client";

import type {
  ExploreHormoneTopicId,
  ExplorePhaseTopicId,
} from "@/types/femtech";

export function PhaseIllustration({
  phaseId,
  active = false,
}: {
  phaseId: ExplorePhaseTopicId;
  active?: boolean;
}) {
  const strokeAccent = active ? "#49362F" : "#AD7561";

  if (phaseId === "phase:menstrual") {
    return (
      <svg
        viewBox="0 0 64 64"
        className="h-11 w-11 shrink-0"
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="28" fill="#E9D9CC" />
        <path
          d="M32 16C26 24 22 30 22 37C22 42.5 26.5 47 32 47C37.5 47 42 42.5 42 37C42 30 38 24 32 16Z"
          fill="#AD7561"
          fillOpacity="0.22"
          stroke={strokeAccent}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M27 38C27 40.5 29.2 42.5 32 42.5"
          fill="none"
          stroke="#49362F"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (phaseId === "phase:follicular") {
    return (
      <svg
        viewBox="0 0 64 64"
        className="h-11 w-11 shrink-0"
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="28" fill="#EEE7DF" />
        <path
          d="M32 47V23"
          stroke={strokeAccent}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M32 34C24 34 20 28 21 22C27 22 32 26 32 34Z"
          fill="#EBD2BF"
          stroke={strokeAccent}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M32 29C39 29 44 24 43 18C37 18 32 22 32 29Z"
          fill="#AD7561"
          fillOpacity="0.24"
          stroke={strokeAccent}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (phaseId === "phase:ovulation") {
    return (
      <svg
        viewBox="0 0 64 64"
        className="h-11 w-11 shrink-0"
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="28" fill="#EBD2BF" fillOpacity="0.65" />
        <circle
          cx="32"
          cy="32"
          r="17"
          fill="none"
          stroke="#AD7561"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        <circle
          cx="32"
          cy="32"
          r="9"
          fill="#AD7561"
          fillOpacity="0.22"
          stroke="#49362F"
          strokeWidth="2.2"
        />
        <circle cx="32" cy="32" r="3" fill="#AD7561" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      className="h-11 w-11 shrink-0"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="28" fill="#EEE7DF" />
      <path
        d="M38 19C30 20 24 27 25 35C26 42 32 47 40 46C34 43 32 37 32 32C32 27 34 22 38 19Z"
        fill="#EBD2BF"
        stroke="#49362F"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M19 42C24 40 29 41 34 44"
        fill="none"
        stroke="#AD7561"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

const PHASE_BAND_X: Record<ExplorePhaseTopicId, number> = {
  "phase:menstrual": 0,
  "phase:follicular": 100,
  "phase:ovulation": 200,
  "phase:luteal": 300,
};

export function CycleRhythmWave({
  activePhaseId,
  phaseNames,
}: {
  activePhaseId: ExplorePhaseTopicId;
  phaseNames: [string, string, string, string];
}) {
  const highlightX = PHASE_BAND_X[activePhaseId];

  return (
    <div className="space-y-2 rounded-2xl border border-[#E5D9CF] bg-[#EEE7DF]/60 p-4">
      <svg
        viewBox="0 0 400 108"
        className="h-24 w-full overflow-visible sm:h-28"
        aria-hidden="true"
      >
        {/* Active phase highlight column */}
        <rect
          x={highlightX}
          y="6"
          width="100"
          height="78"
          rx="12"
          fill="#EBD2BF"
          fillOpacity="0.6"
          stroke="#E5D9CF"
          strokeWidth="1.5"
          className="transition-all duration-300"
        />

        {/* Subtle vertical dividers */}
        <line x1="100" y1="10" x2="100" y2="82" stroke="#E5D9CF" strokeDasharray="3 3" />
        <line x1="200" y1="10" x2="200" y2="82" stroke="#E5D9CF" strokeDasharray="3 3" />
        <line x1="300" y1="10" x2="300" y2="82" stroke="#E5D9CF" strokeDasharray="3 3" />

        {/* Estrogen illustrative curve (terracotta) */}
        <path
          d="M 10 72 C 55 72, 120 68, 175 40 C 205 20, 222 18, 240 44 C 268 62, 315 38, 345 48 C 370 56, 382 68, 392 72"
          fill="none"
          stroke="#AD7561"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Progesterone illustrative curve (cocoa) */}
        <path
          d="M 10 76 C 100 76, 180 76, 225 72 C 265 66, 295 26, 335 28 C 365 30, 380 62, 392 75"
          fill="none"
          stroke="#49362F"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="6 4"
        />

        {/* Phase markers */}
        {phaseNames.map((label, idx) => {
          const xCenter = idx * 100 + 50;
          const isCurrent = idx * 100 === highlightX;
          return (
            <text
              key={label}
              x={xCenter}
              y="99"
              textAnchor="middle"
              fontSize="10"
              fontWeight={isCurrent ? "700" : "500"}
              fill={isCurrent ? "#AD7561" : "#89776D"}
            >
              {label.split(" ")[0]}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

export const PHASE_VISUAL_MAP: Record<ExplorePhaseTopicId, string> = {
  "phase:menstrual": "/femtech/explore/phase-menstrual.svg",
  "phase:follicular": "/femtech/explore/phase-follicular.svg",
  "phase:ovulation": "/femtech/explore/phase-ovulation.svg",
  "phase:luteal": "/femtech/explore/phase-luteal.svg",
};

const HORMONE_SERIES_META: Record<
  ExploreHormoneTopicId,
  { color: string; shortLabel: string; path: string; peakX: number; peakY: number; dash?: string }
> = {
  "hormone:estrogen": {
    color: "#AD7561",
    shortLabel: "E2",
    path: "M 14 134 C 66 134, 134 118, 186 58 C 210 30, 224 28, 244 74 C 272 108, 326 68, 366 86 C 398 100, 412 124, 426 134",
    peakX: 212,
    peakY: 36,
  },
  "hormone:progesterone": {
    color: "#5C4352",
    shortLabel: "P4",
    path: "M 14 140 C 110 140, 198 140, 242 128 C 282 114, 314 38, 356 42 C 388 46, 408 108, 426 136",
    peakX: 350,
    peakY: 42,
    dash: "7 4",
  },
  "hormone:fsh": {
    color: "#C89B96",
    shortLabel: "FSH",
    path: "M 14 114 C 54 84, 88 82, 128 110 C 166 128, 194 122, 224 72 C 244 98, 290 128, 426 128",
    peakX: 78,
    peakY: 90,
  },
  "hormone:lh": {
    color: "#49362F",
    shortLabel: "LH",
    path: "M 14 138 L 194 134 C 208 130, 218 28, 226 20 C 234 28, 244 130, 258 134 L 426 138",
    peakX: 226,
    peakY: 22,
  },
};

export function HormoneComparisonDiagram({
  activeHormoneId,
  onSelectHormone,
  hormoneLabels,
  phaseNames,
  caption,
}: {
  activeHormoneId: ExploreHormoneTopicId;
  onSelectHormone: (id: ExploreHormoneTopicId) => void;
  hormoneLabels: Record<ExploreHormoneTopicId, string>;
  phaseNames: [string, string, string, string];
  caption: string;
}) {
  const orderedIds: ExploreHormoneTopicId[] = [
    "hormone:estrogen",
    "hormone:progesterone",
    "hormone:fsh",
    "hormone:lh",
  ];

  return (
    <div className="space-y-4 rounded-[2rem] border border-[#E5D9CF] bg-[#FFFCF9] p-5 shadow-[0_12px_30px_-18px_rgba(73,54,47,0.16)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Hormone curves">
          {orderedIds.map((id) => {
            const meta = HORMONE_SERIES_META[id];
            const isActive = activeHormoneId === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectHormone(id)}
                className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C4352] ${
                  isActive
                    ? "border-[#49362F] bg-[#49362F] text-[#FFFCF9] shadow-xs"
                    : "border-[#E5D9CF] bg-[#F7F4F0] text-[#49362F] hover:border-[#AD7561]/55 hover:bg-[#EEE7DF]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full border border-[#FFFCF9]/60"
                  style={{ backgroundColor: meta.color }}
                />
                <span>{hormoneLabels[id]}</span>
              </button>
            );
          })}
        </div>
        <span className="text-[11px] font-medium text-[#89776D]">
          {HORMONE_SERIES_META[activeHormoneId].shortLabel} · illustrative wave
        </span>
      </div>

      <div className="rounded-2xl border border-[#E5D9CF] bg-gradient-to-b from-[#F7F4F0] to-[#EEE7DF]/65 p-3 sm:p-4">
        <svg
          viewBox="0 0 440 170"
          className="h-44 w-full overflow-visible sm:h-52"
          aria-hidden="true"
        >
          {/* Soft phase column bands */}
          <rect x="10" y="10" width="105" height="136" rx="10" fill="#E9D9CC" fillOpacity="0.45" />
          <rect x="115" y="10" width="105" height="136" rx="10" fill="#FFFCF9" fillOpacity="0.65" />
          <rect x="220" y="10" width="105" height="136" rx="10" fill="#EBD2BF" fillOpacity="0.55" />
          <rect x="325" y="10" width="105" height="136" rx="10" fill="#E9D9CC" fillOpacity="0.35" />

          {/* Vertical dividers */}
          <line x1="115" y1="14" x2="115" y2="144" stroke="#E5D9CF" strokeDasharray="3 3" />
          <line x1="220" y1="14" x2="220" y2="144" stroke="#E5D9CF" strokeDasharray="3 3" />
          <line x1="325" y1="14" x2="325" y2="144" stroke="#E5D9CF" strokeDasharray="3 3" />

          {/* Baseline */}
          <line x1="10" y1="144" x2="430" y2="144" stroke="#E5D9CF" strokeWidth="1.5" />

          {/* Curves */}
          {orderedIds.map((id) => {
            const meta = HORMONE_SERIES_META[id];
            const isActive = activeHormoneId === id;
            return (
              <g key={id} className="transition-opacity duration-300" opacity={isActive ? 1 : 0.28}>
                <path
                  d={meta.path}
                  fill="none"
                  stroke={meta.color}
                  strokeWidth={isActive ? 3.8 : 2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={meta.dash}
                />
                {isActive && (
                  <>
                    <circle
                      cx={meta.peakX}
                      cy={meta.peakY}
                      r="9"
                      fill={meta.color}
                      fillOpacity="0.2"
                    />
                    <circle
                      cx={meta.peakX}
                      cy={meta.peakY}
                      r="4.5"
                      fill={meta.color}
                      stroke="#FFFCF9"
                      strokeWidth="1.5"
                    />
                  </>
                )}
              </g>
            );
          })}

          {/* Phase labels */}
          {phaseNames.map((label, idx) => (
            <text
              key={label}
              x={62.5 + idx * 105}
              y="162"
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="600"
              fill="#49362F"
            >
              {label.split(" ")[0]}
            </text>
          ))}
        </svg>
      </div>

      <p className="text-xs leading-relaxed text-[#89776D]">{caption}</p>
    </div>
  );
}

export function HormoneSparkline({
  hormoneId,
}: {
  hormoneId: ExploreHormoneTopicId;
}) {
  if (hormoneId === "hormone:estrogen") {
    return (
      <svg viewBox="0 0 180 48" className="h-11 w-full" aria-hidden="true">
        <path
          d="M 6 40 C 34 40, 56 34, 82 14 C 92 8, 100 18, 110 28 C 126 34, 142 20, 156 26 C 166 30, 172 38, 175 40"
          fill="none"
          stroke="#AD7561"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="86" cy="12" r="4" fill="#AD7561" />
      </svg>
    );
  }

  if (hormoneId === "hormone:progesterone") {
    return (
      <svg viewBox="0 0 180 48" className="h-11 w-full" aria-hidden="true">
        <path
          d="M 6 41 C 45 41, 75 41, 95 38 C 115 32, 128 10, 148 12 C 162 14, 170 30, 175 40"
          fill="none"
          stroke="#49362F"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="144" cy="12" r="4" fill="#49362F" />
      </svg>
    );
  }

  if (hormoneId === "hormone:fsh") {
    return (
      <svg viewBox="0 0 180 48" className="h-11 w-full" aria-hidden="true">
        <path
          d="M 6 34 C 24 22, 40 20, 56 32 C 70 38, 78 36, 88 18 C 96 28, 116 38, 175 38"
          fill="none"
          stroke="#89776D"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="36" cy="22" r="3.5" fill="#89776D" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 48" className="h-11 w-full" aria-hidden="true">
      <path
        d="M 6 40 L 68 39 C 78 38, 84 10, 90 8 C 96 10, 102 38, 112 39 L 175 40"
        fill="none"
        stroke="#AD7561"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="90" cy="9" r="4" fill="#AD7561" />
    </svg>
  );
}
