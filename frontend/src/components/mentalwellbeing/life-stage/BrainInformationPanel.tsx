"use client";

import {
  Brain,
  Lightbulb,
  MapPin,
  Moon,
  Network,
  Sparkles,
  Utensils,
  Zap,
} from "lucide-react";
import {
  BRAIN_REGIONS,
  getRegionStageRelevance,
  type BrainRegionKey,
  type LifeStageDefinition,
} from "@/lib/mentalwellbeing/lifeStageData";
import { BrainRegionSelector } from "@/components/mentalwellbeing/life-stage/BrainRegionSelector";

export type BrainInfoTab = "brain" | "sleep" | "foods" | "focus";

interface BrainInformationPanelProps {
  stage: LifeStageDefinition;
  selectedRegion: BrainRegionKey;
  onSelectRegion: (key: BrainRegionKey) => void;
  activeTab: BrainInfoTab;
  onChangeTab: (tab: BrainInfoTab) => void;
}

export function BrainInformationPanel({
  stage,
  selectedRegion,
  onSelectRegion,
  activeTab,
  onChangeTab,
}: BrainInformationPanelProps) {
  const activeRegion =
    BRAIN_REGIONS.find((r) => r.key === selectedRegion) ?? BRAIN_REGIONS[0];

  return (
    <div className="flex flex-col rounded-3xl border border-white/80 bg-white/75 backdrop-blur-lg p-5 sm:p-6 space-y-4 shadow-[0_12px_28px_-18px_rgba(130,48,98,0.16)] h-full">
      <div
        role="tablist"
        aria-label="Brain information sections"
        className="grid grid-cols-4 gap-1 rounded-2xl border border-[#EAD6E5] bg-white/90 p-1"
      >
        {(
          [
            { id: "brain", label: "Regions", icon: Brain },
            { id: "sleep", label: "Sleep", icon: Moon },
            { id: "foods", label: "Foods", icon: Utensils },
            { id: "focus", label: "Focus", icon: Zap },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeTab(tab.id)}
              className={`inline-flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition cursor-pointer ${
                active
                  ? "bg-[#9E6BB8] text-white shadow-sm"
                  : "text-[#64426D] hover:bg-[#FCEFF5]"
              }`}
            >
              <Icon className="h-3 w-3" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "brain" && (
        <div className="space-y-4 flex-1">
          <BrainRegionSelector
            selectedRegion={selectedRegion}
            onSelectRegion={onSelectRegion}
          />

          <div className="rounded-2xl border border-[#E7D5EE] bg-white/95 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-full shrink-0"
                style={{ backgroundColor: activeRegion.color }}
                aria-hidden="true"
              />
              <h3 className="font-display text-lg font-semibold text-[#3E2245]">
                {activeRegion.name}
              </h3>
            </div>

            <p className="text-[11px] text-[#6E5673] flex items-start gap-1.5">
              <MapPin
                className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#9E6BB8]"
                aria-hidden="true"
              />
              <span>
                <strong className="text-[#3E2245]">Location:</strong>{" "}
                {activeRegion.location}
              </span>
            </p>

            <p className="text-xs text-[#4C3254] leading-relaxed">
              <strong className="text-[#3E2245]">Main functions:</strong>{" "}
              {activeRegion.generalFunction}
            </p>

            <p className="text-xs text-[#4C3254] leading-relaxed">
              <strong className="text-[#3E2245]">Everyday examples:</strong>{" "}
              {activeRegion.everydayExamples}
            </p>

            <p className="text-xs text-[#4C3254] leading-relaxed flex items-start gap-1.5">
              <Network
                className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#9E6BB8]"
                aria-hidden="true"
              />
              <span>
                <strong className="text-[#3E2245]">Network teamwork:</strong>{" "}
                {activeRegion.networkCommunication}
              </span>
            </p>

            <div className="rounded-xl bg-[#FAF2F8] border border-[#EFE0EA] p-3 space-y-1">
              <p className="text-[11px] font-semibold text-[#8A4A78]">
                Development &amp; {stage.cardTitle} Context
              </p>
              <p className="text-xs text-[#5E4564] leading-relaxed">
                {getRegionStageRelevance(stage, activeRegion.key)}
              </p>
              <p className="text-[11px] text-[#7A5E81] leading-relaxed">
                {activeRegion.developmentNote}
              </p>
            </div>

            <p className="text-[11px] text-[#5B3E64] bg-[#F4F8F5] border border-[#D9E8DE] rounded-xl p-2.5 flex items-start gap-1.5">
              <Lightbulb
                className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#4E8364]"
                aria-hidden="true"
              />
              <span>
                <strong>Science fact:</strong> {activeRegion.scienceFact}
              </span>
            </p>
          </div>
        </div>
      )}

      {activeTab === "sleep" && (
        <div className="space-y-4 flex-1">
          <div className="rounded-2xl border border-[#E4D1EE] bg-[#F5EAF9]/90 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6D4180]">
              Recommended Sleep ({stage.cardTitle})
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-[#3E2245]">
              {stage.sleepHoursRecommended}
            </p>
          </div>
          <p className="text-xs text-[#5E4564] leading-relaxed">
            {stage.sleepAndMemoryNote}
          </p>
        </div>
      )}

      {activeTab === "foods" && (
        <div className="space-y-2 flex-1">
          <p className="text-xs font-semibold text-[#3E2245]">
            Key Brain-Supportive Foods ({stage.cardTitle})
          </p>
          <div className="space-y-2">
            {stage.foods.slice(0, 5).map((food) => (
              <div
                key={food.name}
                className="flex items-center gap-3 rounded-2xl border border-[#EFE0EA] bg-white/90 px-3 py-2"
              >
                <span className="text-lg" aria-hidden="true">
                  {food.emoji}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#3E2245]">
                    {food.name}
                  </p>
                  <p className="text-[11px] text-[#7A5E81] truncate">
                    {food.importantNutrient}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "focus" && (
        <div className="space-y-3 flex-1">
          <p className="text-xs font-semibold text-[#3E2245] flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#C26791]" aria-hidden="true" />
            Supporting Focus &amp; Memory ({stage.cardTitle})
          </p>
          <ul className="space-y-2 text-xs text-[#5E4564] leading-relaxed">
            {stage.focusAndMemoryTips.map((tip) => (
              <li
                key={tip}
                className="rounded-2xl border border-[#EFE0EA] bg-white/90 p-3"
              >
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
