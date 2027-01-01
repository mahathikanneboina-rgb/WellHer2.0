"use client";

import {
  BRAIN_REGIONS,
  type BrainRegionKey,
} from "@/lib/mentalwellbeing/lifeStageData";

interface BrainRegionSelectorProps {
  selectedRegion: BrainRegionKey;
  onSelectRegion: (key: BrainRegionKey) => void;
}

export function BrainRegionSelector({
  selectedRegion,
  onSelectRegion,
}: BrainRegionSelectorProps) {
  return (
    <div
      role="group"
      aria-label="Select a brain region"
      className="grid grid-cols-2 gap-2"
    >
      {BRAIN_REGIONS.map((region) => {
        const active = region.key === selectedRegion;
        return (
          <button
            key={region.key}
            type="button"
            aria-pressed={active}
            onClick={() => onSelectRegion(region.key)}
            className={`rounded-xl border px-3 py-2 text-left text-[11px] font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E6BB8] ${
              active
                ? "border-[#9E6BB8] bg-[#F5EAF9] text-[#4E2866] shadow-xs"
                : "border-[#E9D4E2] bg-white/90 text-[#64426D] hover:bg-[#FCEFF5]"
            }`}
          >
            <span
              className="inline-block h-2 w-2 rounded-full mr-1.5"
              style={{ backgroundColor: region.color }}
              aria-hidden="true"
            />
            {region.name}
          </button>
        );
      })}
    </div>
  );
}
