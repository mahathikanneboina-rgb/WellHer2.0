"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Apple,
  ArrowRight,
  Carrot,
  Check,
  Egg,
  Leaf,
  Milk,
  Nut,
  Plus,
  Search,
  Sparkles,
  Wheat,
  X,
} from "lucide-react";
import type { LifeStage } from "@/types/nutrition";
import { PANTRY_STAPLES } from "@/lib/nutritech/meal-planner";
import {
  getSuggestedPantryMeals,
  type PantryIngredientSpec,
  type ScaledPantryMeal,
} from "@/lib/nutritech/pantry-matcher";

interface PantryMatcherSectionProps {
  lifeStage: LifeStage;
  isPreview?: boolean;
  onStatusMessage: (msg: string | null, err: string | null) => void;
}

const CUSTOM_PANTRY_STORAGE_KEY = "wellher_custom_pantry_items_v1";

const ICON_MAP: Record<PantryIngredientSpec["iconKey"], typeof Leaf> = {
  grain: Wheat,
  legume: Sparkles,
  leaf: Leaf,
  fruit: Apple,
  dairy: Milk,
  egg: Egg,
  nut: Nut,
  veggie: Carrot,
  spice: Sparkles,
};

const ACCENT_TILE: Record<PantryIngredientSpec["accent"], string> = {
  sage: "bg-sage-soft/70 border-sage-border text-sage-dark",
  berry: "bg-berry-soft/70 border-berry-border text-berry-dark",
  peach: "bg-peach-soft/70 border-peach-border text-peach-dark",
  lavender: "bg-lavender-soft/70 border-lavender-border text-lavender-dark",
  sky: "bg-sky-soft/70 border-sky-border text-sky",
};

export function PantryMatcherSection({
  lifeStage,
  isPreview = false,
  onStatusMessage,
}: PantryMatcherSectionProps) {
  const [customItems, setCustomItems] = useState<string[]>([]);
  const [selectedPantry, setSelectedPantry] = useState<string[]>([
    "Dal / Lentils",
    "Rice",
    "Leafy greens",
  ]);
  const [searchQuery, setSearchQuery] = useState("");
  const [newItemInput, setNewItemInput] = useState("");
  const [loggingId, setLoggingId] = useState<string | null>(null);
  const [loggedIds, setLoggedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CUSTOM_PANTRY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCustomItems(parsed.filter((v): v is string => typeof v === "string"));
        }
      }
    } catch {
      // Ignore storage errors gracefully
    }
  }, []);

  const persistCustom = (next: string[]) => {
    setCustomItems(next);
    try {
      window.localStorage.setItem(
        CUSTOM_PANTRY_STORAGE_KEY,
        JSON.stringify(next)
      );
    } catch {
      // Ignore storage errors gracefully
    }
  };

  const allPantryItems = useMemo(() => {
    const seen = new Set<string>();
    const combined: string[] = [];
    for (const item of [...PANTRY_STAPLES, ...customItems]) {
      const key = item.trim().toLowerCase();
      if (key && !seen.has(key)) {
        seen.add(key);
        combined.push(item.trim());
      }
    }
    return combined;
  }, [customItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allPantryItems;
    return allPantryItems.filter((item) => item.toLowerCase().includes(q));
  }, [allPantryItems, searchQuery]);

  const handleAddCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newItemInput.trim();
    if (cleaned.length < 2) return;

    const alreadyExists = allPantryItems.some(
      (item) => item.toLowerCase() === cleaned.toLowerCase()
    );

    if (!alreadyExists) {
      persistCustom([...customItems, cleaned]);
    }
    setSelectedPantry((prev) =>
      prev.some((item) => item.toLowerCase() === cleaned.toLowerCase())
        ? prev
        : [...prev, cleaned]
    );
    setNewItemInput("");
    setSearchQuery("");
  };

  const handleRemoveCustomItem = (item: string) => {
    persistCustom(customItems.filter((c) => c !== item));
    setSelectedPantry((prev) => prev.filter((s) => s !== item));
  };

  const toggleItem = (item: string) => {
    setSelectedPantry((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const suggestions = useMemo(
    () => getSuggestedPantryMeals(selectedPantry, lifeStage),
    [selectedPantry, lifeStage]
  );

  const handleLogPantryMeal = async (entry: ScaledPantryMeal) => {
    if (isPreview) {
      onStatusMessage(
        null,
        "Log in to add suggested pantry meals straight to your Food Diary."
      );
      return;
    }

    setLoggingId(entry.recipe.id);
    onStatusMessage(null, null);
    try {
      const response = await fetch("/api/nutritech/diary/quick-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mealType: entry.recipe.mealType,
          title: entry.recipe.title,
          servingLabel: entry.servingLabel.slice(0, 58),
          servingGrams: entry.gramsEstimate,
          calories: entry.caloriesEstimate,
          notes: `From Pantry Matcher (${lifeStage}: ${entry.servingLabel})`,
        }),
      });
      const json = await response.json();
      if (!response.ok || !json.success) {
        onStatusMessage(
          null,
          json.message ?? "Could not add this pantry meal to your diary."
        );
        return;
      }
      setLoggedIds((prev) => ({ ...prev, [entry.recipe.id]: true }));
      onStatusMessage(
        `Added "${entry.recipe.title}" (${entry.servingLabel}) to your Food Diary!`,
        null
      );
    } catch {
      onStatusMessage(null, "Network error while adding meal to your diary.");
    } finally {
      setLoggingId(null);
    }
  };

  return (
    <section className="rounded-[2rem] border border-line bg-surface p-6 sm:p-8 shadow-card space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold text-ink">
            What&apos;s in your kitchen today?
          </h2>
          <p className="text-sm text-ink-muted">
            Add or search items in your pantry, pick what you have on hand, and
            see exact ingredient quantities and serving amounts for{" "}
            <strong className="text-ink">{lifeStage}</strong>.
          </p>
        </div>
        {selectedPantry.length > 0 && (
          <button
            type="button"
            onClick={() => setSelectedPantry([])}
            className="self-start sm:self-center text-xs font-semibold text-berry-dark hover:underline cursor-pointer"
          >
            Clear selected ({selectedPantry.length})
          </button>
        )}
      </div>

      {/* Add to Pantry + Search Pantry controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <form onSubmit={handleAddCustomItem} className="flex gap-2">
          <input
            type="text"
            value={newItemInput}
            onChange={(e) => setNewItemInput(e.target.value)}
            placeholder="Add food item (e.g., Ragi, Tomato, Sweet potato)"
            aria-label="Add food item to pantry"
            className="flex-1 min-w-0 min-h-[42px] rounded-full border border-line-strong bg-cream/60 px-4 text-sm text-ink focus:outline-none focus:border-sage"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 min-h-[42px] rounded-full bg-sage text-white px-4 text-xs sm:text-sm font-semibold hover:bg-sage-dark transition-colors shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </form>

        <div className="relative">
          <Search className="h-4 w-4 text-ink-soft absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search items in your pantry..."
            aria-label="Search pantry items"
            className="w-full min-h-[42px] rounded-full border border-line-strong bg-surface pl-10 pr-9 text-sm text-ink focus:outline-none focus:border-berry"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear pantry search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Pantry Item Chips */}
      <div className="flex flex-wrap gap-2">
        {filteredItems.length === 0 ? (
          <p className="text-xs text-ink-muted py-1">
            No pantry items match &ldquo;{searchQuery}&rdquo;. Add it using the
            box above!
          </p>
        ) : (
          filteredItems.map((item) => {
            const active = selectedPantry.includes(item);
            const isCustom = customItems.includes(item);
            return (
              <div key={item} className="inline-flex items-center">
                <button
                  type="button"
                  onClick={() => toggleItem(item)}
                  className={`min-h-[38px] border px-3.5 text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
                    isCustom ? "rounded-l-full border-r-0" : "rounded-full"
                  } ${
                    active
                      ? "bg-berry text-white border-berry"
                      : "bg-cream text-ink border-line-strong hover:border-berry/70"
                  }`}
                >
                  {item}
                </button>
                {isCustom && (
                  <button
                    type="button"
                    onClick={() => handleRemoveCustomItem(item)}
                    aria-label={`Remove ${item} from pantry`}
                    className={`min-h-[38px] px-2 rounded-r-full border border-l-0 cursor-pointer transition-colors ${
                      active
                        ? "bg-berry text-white/90 border-berry hover:text-white"
                        : "bg-cream text-ink-soft border-line-strong hover:text-berry-dark"
                    }`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Visual Suggested Meals */}
      <div className="pt-4 border-t border-line space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-sage-dark">
            Visual meal ideas for {lifeStage} ({suggestions.length})
          </p>
          <p className="text-[11px] text-ink-muted">
            Quantities shown are educational approximate estimates
          </p>
        </div>

        {suggestions.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line-strong bg-cream/50 px-4 py-6 text-center text-sm text-ink-muted">
            Select one or more ingredients above to visualize ingredients,
            quantities, and the final meal bowl.
          </p>
        ) : (
          <div className="space-y-4">
            {suggestions.map((entry) => {
              const { recipe } = entry;
              const isLogging = loggingId === recipe.id;
              const isLogged = Boolean(loggedIds[recipe.id]);

              return (
                <article
                  key={recipe.id}
                  className="rounded-3xl border border-sage-border/80 bg-gradient-to-br from-sage-soft/35 via-white to-cream p-4 sm:p-5 space-y-4 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-surface border border-sage-border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-sage-dark">
                          {recipe.mealType}
                        </span>
                        <span className="text-[11px] font-medium text-ink-soft">
                          ~{entry.caloriesEstimate} kcal est.
                        </span>
                      </div>
                      <h3 className="font-display text-lg sm:text-xl font-semibold text-ink mt-1">
                        {recipe.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
                        {recipe.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {entry.matchedTerms.map((term) => (
                        <span
                          key={term}
                          className="rounded-full bg-berry-soft border border-berry-border px-2.5 py-0.5 text-[10px] font-semibold text-berry-dark"
                        >
                          Using {term}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Ingredients visual -> Arrow -> Final Dish Bowl with numeric quantity underneath */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                    <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {entry.scaledIngredients.map((ing) => {
                        const Icon = ICON_MAP[ing.iconKey];
                        return (
                          <div
                            key={ing.name}
                            className={`rounded-2xl border p-2.5 text-center space-y-1.5 flex flex-col items-center justify-center ${ACCENT_TILE[ing.accent]}`}
                          >
                            <span className="h-9 w-9 rounded-full bg-white/90 border border-white shadow-xs flex items-center justify-center">
                              <Icon className="h-4 w-4" />
                            </span>
                            <p className="text-[11px] font-semibold text-ink leading-tight">
                              {ing.name}
                            </p>
                            <span className="rounded-full bg-white/90 border border-white px-2 py-0.5 text-[11px] font-bold text-ink">
                              {ing.scaledQtyLabel}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="hidden lg:flex lg:col-span-1 justify-center">
                      <span className="h-9 w-9 rounded-full bg-white border border-sage-border shadow-xs flex items-center justify-center text-sage-dark">
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>

                    {/* Final Product Bowl + Numeric Quantity Below */}
                    <div className="lg:col-span-4 flex flex-col items-center text-center space-y-2">
                      <div className="relative h-32 w-32 sm:h-36 sm:w-36 rounded-full overflow-hidden border-4 border-white shadow-card bg-[#faf1f6]">
                        <Image
                          src={recipe.image}
                          alt={recipe.title}
                          fill
                          sizes="144px"
                          className="object-cover"
                        />
                      </div>

                      <div className="rounded-2xl border border-sage-border bg-sage-soft/85 px-3.5 py-1.5">
                        <p className="text-xs font-bold text-sage-dark">
                          Take {entry.servingLabel}
                        </p>
                        <p className="text-[10px] text-ink-muted">
                          {lifeStage} · {entry.stageNote}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Quick Add to Food Diary */}
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1 border-t border-line/70">
                    {isLogged && (
                      <Link
                        href="/nutritech/diary"
                        className="text-xs font-semibold text-sage-dark hover:underline"
                      >
                        View Diary →
                      </Link>
                    )}
                    <button
                      type="button"
                      disabled={isLogging}
                      onClick={() => void handleLogPantryMeal(entry)}
                      className={`inline-flex items-center gap-1.5 min-h-[38px] rounded-full px-4 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                        isLogged
                          ? "bg-sage-soft text-sage-dark border border-sage-border"
                          : "bg-sage text-white hover:bg-sage-dark"
                      }`}
                    >
                      {isLogged ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Added to Diary
                        </>
                      ) : isLogging ? (
                        "Adding..."
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          Add to Food Diary
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
