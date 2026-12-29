"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowLeftRight, Sparkles } from "lucide-react";
import {
  DETAILED_SUBSTITUTIONS,
  type DetailedSubstitution,
} from "@/lib/nutriher/smart-substitution";

type CategoryFilter =
  | "All"
  | "Protein"
  | "Grain"
  | "Dairy"
  | "Greens"
  | "Fats & Nuts";

type BudgetFilter = "All" | "low" | "moderate";

const CATEGORY_CARDS: Array<{
  id: Exclude<CategoryFilter, "All">;
  label: string;
  tagline: string;
  image: string;
  tint: string;
}> = [
  {
    id: "Protein",
    label: "Protein",
    tagline: "Paneer, tofu, dal & eggs",
    image: "/images/indian-food-rajma.jpg",
    tint: "from-[#ffd6c2]/80 via-white to-[#fff9f5] border-[#f9bfa3]",
  },
  {
    id: "Grain",
    label: "Grain",
    tagline: "Roti, jowar, ragi & idli",
    image: "/images/indian-food-jowar-bhakri.jpg",
    tint: "from-[#d1fae5]/80 via-white to-[#fff9f5] border-[#a7f3d0]",
  },
  {
    id: "Dairy",
    label: "Dairy",
    tagline: "Milk, curd & plant milks",
    image: "/images/hero-breakfast.jpg",
    tint: "from-[#e8f3fe]/90 via-white to-[#fff9f5] border-[#bedbf9]",
  },
  {
    id: "Greens",
    label: "Greens",
    tagline: "Palak, methi & broccoli",
    image: "/images/indian-food-palak-dal-editorial.jpg",
    tint: "from-[#d1fae5]/90 via-white to-[#fce7f3]/35 border-[#a7f3d0]",
  },
  {
    id: "Fats & Nuts",
    label: "Fats & Nuts",
    tagline: "Almonds, seeds & avocado",
    image: "/images/meal-roasted-chana-fruit.jpg",
    tint: "from-[#fce7f3]/85 via-white to-[#e9d5ff]/40 border-[#f9a8d4]",
  },
];

const CATEGORY_IMAGE_MAP: Record<
  DetailedSubstitution["category"],
  string
> = {
  Protein: "/images/indian-food-rajma.jpg",
  Grain: "/images/indian-food-jowar-bhakri.jpg",
  Dairy: "/images/hero-breakfast.jpg",
  Greens: "/images/indian-food-palak-dal-editorial.jpg",
  "Fats & Nuts": "/images/meal-roasted-chana-fruit.jpg",
  Snack: "/images/meal-roasted-chana-fruit.jpg",
};

const SWAP_IMAGE_MAP: Record<string, string> = {
  "Firm Tofu": "/images/lifestyle-salad.jpg",
  "Boiled Chickpeas / Rajma": "/images/indian-food-rajma.jpg",
  "Boiled Eggs": "/images/indian-food-poha-editorial.jpg",
  "Jowar (Sorghum) Roti": "/images/indian-food-jowar-bhakri.jpg",
  "Ragi (Finger Millet) Roti/Dosa": "/images/indian-food-ragi-mudde.jpg",
  "Steamed Idli": "/images/indian-food-idli.jpg",
  "Fortified Soy Milk": "/images/indian-food-sattu.jpg",
  "Fortified Oat Milk": "/images/meal-oats-banana.jpg",
  "Plain Curd / Dahi": "/images/hero-breakfast.jpg",
  "Methi (Fenugreek Leaves)": "/images/indian-food-palak-dal-editorial.jpg",
  "Amaranth (Chaulai / Thotakura)": "/images/indian-food-palak-dal-editorial.jpg",
  Broccoli: "/images/lifestyle-salad.jpg",
  "Roasted Peanuts": "/images/meal-roasted-chana-fruit.jpg",
  "Roasted Sunflower / Pumpkin Seeds": "/images/meal-oats-banana.jpg",
  "Roasted Chana": "/images/meal-roasted-chana-fruit.jpg",
  "Peanut Butter (unsweetened)": "/images/bloom-hero-bowl.jpg",
  "Hummus (chickpea sesame dip)": "/images/indian-food-rajma.jpg",
  "Flaxseed Chutney Powder": "/images/indian-food-idli.jpg",
};

export function SmartSubstitutionsEmbedded() {
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [budget, setBudget] = useState<BudgetFilter>("All");

  const filtered = DETAILED_SUBSTITUTIONS.filter(
    (item) => category === "All" || item.category === category
  );

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-berry-dark">
            <Sparkles className="h-3.5 w-3.5" />
            Smart Food Substitutions
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink flex items-center gap-2">
            <ArrowLeftRight className="h-5 w-5 text-berry" />
            Swap ingredients by category
          </h2>
          <p className="text-sm text-ink-muted max-w-2xl">
            Pick a food category to browse animated ingredient swaps filtered by
            dietary need and budget tier.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 shrink-0">
          {(["All", "low", "moderate"] as BudgetFilter[]).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBudget(b)}
              className={`min-h-[38px] rounded-full border px-3.5 text-xs font-semibold capitalize cursor-pointer transition-colors ${
                budget === b
                  ? "bg-berry text-white border-berry"
                  : "bg-surface text-ink-muted border-line hover:border-berry/60"
              }`}
            >
              {b === "All" ? "Any budget" : `${b} tier`}
            </button>
          ))}
        </div>
      </div>

      {/* Animated Category Showcase Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <button
          type="button"
          onClick={() => setCategory("All")}
          className={`bloom-card-3d text-left rounded-3xl border p-3 flex flex-col items-center justify-center text-center gap-2 cursor-pointer transition-all ${
            category === "All"
              ? "bg-gradient-to-br from-sage-soft via-white to-berry-soft/60 border-sage ring-2 ring-sage-border shadow-card"
              : "bg-surface border-line hover:border-sage/60"
          }`}
        >
          <div className="h-16 w-16 rounded-2xl bg-sage-soft/80 border border-white shadow-xs flex items-center justify-center text-sage-dark animate-gentle-bounce">
            <ArrowLeftRight className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-bold text-ink">All Categories</p>
            <p className="text-[10px] text-ink-muted">Every swap</p>
          </div>
        </button>

        {CATEGORY_CARDS.map((card, idx) => {
          const active = category === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setCategory(card.id)}
              style={{ animationDelay: `${idx * 70}ms` }}
              className={`bloom-card-3d text-left rounded-3xl border bg-gradient-to-br p-3 flex flex-col items-center text-center gap-2 cursor-pointer animate-fade-up ${
                card.tint
              } ${
                active
                  ? "ring-2 ring-sage border-sage shadow-card"
                  : "hover:border-sage/60"
              }`}
            >
              <div
                className={`relative h-16 w-16 rounded-2xl overflow-hidden border-2 border-white shadow-sm shrink-0 ${
                  idx % 2 === 0 ? "animate-float-slow" : "animate-float-delayed"
                }`}
              >
                <Image
                  src={card.image}
                  alt={card.label}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink truncate">
                  {card.label}
                </p>
                <p className="text-[10px] text-ink-muted leading-tight">
                  {card.tagline}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Animated Swap Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item, cardIdx) => {
          const swaps = item.swaps.filter(
            (s) => budget === "All" || s.budget === budget
          );
          if (swaps.length === 0) return null;
          const catImg = CATEGORY_IMAGE_MAP[item.category];

          return (
            <article
              key={item.original}
              style={{ animationDelay: `${(cardIdx % 4) * 60}ms` }}
              className="group rounded-3xl border border-line bg-surface p-5 sm:p-6 shadow-card bloom-card-3d space-y-4 animate-fade-up"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative h-14 w-14 rounded-2xl overflow-hidden border-2 border-white shadow-sm shrink-0 bloom-emblem">
                    <Image
                      src={catImg}
                      alt={item.original}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="inline-flex rounded-full bg-cream-soft border border-line px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-soft">
                      {item.category}
                    </span>
                    <h3 className="font-display text-xl font-semibold text-ink truncate">
                      {item.original}
                    </h3>
                  </div>
                </div>
                <span className="h-9 w-9 rounded-full bg-berry-soft border border-berry-border flex items-center justify-center text-berry-dark shrink-0 transition-transform duration-300 group-hover:rotate-180">
                  <ArrowLeftRight className="h-4 w-4" />
                </span>
              </div>

              <ul className="space-y-2.5">
                {swaps.map((s) => {
                  const swapImg = SWAP_IMAGE_MAP[s.name] ?? catImg;
                  return (
                    <li
                      key={s.name}
                      className="rounded-2xl border border-sage-border/70 bg-sage-soft/35 p-3 flex items-center gap-3 transition-transform duration-200 hover:translate-x-1"
                    >
                      <div className="relative h-12 w-12 rounded-xl overflow-hidden border border-white shadow-xs shrink-0">
                        <Image
                          src={swapImg}
                          alt={s.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="text-sm font-semibold text-ink">
                            {s.name}
                          </span>
                          <span className="rounded-full bg-surface border border-line px-2 py-0.5 text-[10px] font-semibold capitalize text-ink-muted shrink-0">
                            {s.budget} tier
                          </span>
                        </div>
                        <p className="text-xs text-ink-muted">
                          {s.nutritionBenefit}
                        </p>
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {s.tags.map((t) => (
                            <span
                              key={t}
                              className="rounded-full bg-surface px-2 py-0.5 text-[10px] text-sage-dark border border-sage-border/60"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
}
