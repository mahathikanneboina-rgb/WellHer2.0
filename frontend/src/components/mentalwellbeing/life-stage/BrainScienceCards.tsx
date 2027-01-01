"use client";

import { useState } from "react";
import { ChevronDown, Lightbulb } from "lucide-react";
import { BRAIN_SCIENCE_CARDS } from "@/lib/mentalwellbeing/lifeStageData";

export function BrainScienceCards() {
  const [openId, setOpenId] = useState<string>(BRAIN_SCIENCE_CARDS[0].id);

  return (
    <section
      aria-label="Did You Know brain science learning cards"
      className="rounded-3xl border border-white/80 bg-white/75 backdrop-blur-lg p-6 sm:p-8 space-y-5"
    >
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A68B0]">
          Neuroscience Foundations
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2245] flex items-center gap-2">
          <Lightbulb className="h-6 w-6 text-[#C7854B]" aria-hidden="true" />
          Did You Know?
        </h2>
        <p className="text-xs sm:text-sm text-[#614768]">
          Click any card to reveal how everyday brain networks work together.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {BRAIN_SCIENCE_CARDS.map((card) => {
          const isOpen = openId === card.id;
          return (
            <button
              key={card.id}
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? "" : card.id)}
              className={`rounded-2xl border p-4 text-left transition cursor-pointer flex flex-col justify-between gap-3 ${
                isOpen
                  ? "border-[#9E6BB8] bg-gradient-to-br from-[#FAF2FA] to-white shadow-sm"
                  : "border-[#EFE0EA] bg-white/90 hover:bg-[#FCEFF5]"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#3E2245]">
                    {card.title}
                  </h3>
                  <p className="text-[11px] font-medium text-[#8A549E]">
                    {card.subtitle}
                  </p>
                </div>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#7A5E81] transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </div>

              {isOpen && (
                <div className="space-y-2 border-t border-[#EFE0EA] pt-3">
                  <p className="text-xs text-[#5E4564] leading-relaxed">
                    {card.explanation}
                  </p>
                  <p className="rounded-xl bg-[#F4F8F5] border border-[#D8E7DD] px-3 py-2 text-[11px] font-medium text-[#376349]">
                    Takeaway: {card.takeaway}
                  </p>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
