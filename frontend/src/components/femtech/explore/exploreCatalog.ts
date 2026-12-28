import type {
  ExploreFactTopicId,
  ExploreHormoneTopicId,
  ExploreLanguageCode,
  ExploreMythTopicId,
  ExplorePhaseTopicId,
  ExploreTopicId,
} from "@/types/femtech";
import type { ExploreLocaleContent } from "./exploreContentTypes";
import { EN_CONTENT } from "./locales/en";
import { HI_CONTENT } from "./locales/hi";
import { KN_CONTENT } from "./locales/kn";
import { ML_CONTENT } from "./locales/ml";
import { MR_CONTENT } from "./locales/mr";
import { TA_CONTENT } from "./locales/ta";
import { TE_CONTENT } from "./locales/te";

export const EXPLORE_LOCALES: Record<ExploreLanguageCode, ExploreLocaleContent> = {
  en: EN_CONTENT,
  te: TE_CONTENT,
  hi: HI_CONTENT,
  ta: TA_CONTENT,
  kn: KN_CONTENT,
  ml: ML_CONTENT,
  mr: MR_CONTENT,
};

export const EXPLORE_LANGUAGE_STORAGE_KEY = "cyclher_explore_language";

export interface ResolvedExploreTopicSummary {
  id: ExploreTopicId;
  kind: "phase" | "hormone" | "myth" | "fact";
  kindLabel: string;
  title: string;
  subtitle: string;
}

/**
 * Resolves any saved/recent topic ID into the currently selected language.
 */
export function resolveExploreTopicSummary(
  topicId: ExploreTopicId,
  locale: ExploreLocaleContent
): ResolvedExploreTopicSummary | null {
  if (topicId.startsWith("phase:")) {
    const phase = locale.phases.find(
      (item) => item.id === (topicId as ExplorePhaseTopicId)
    );
    if (!phase) return null;
    return {
      id: topicId,
      kind: "phase",
      kindLabel: locale.learningSpace.topicKindLabels.phase,
      title: phase.name,
      subtitle: phase.hookLine,
    };
  }

  if (topicId.startsWith("hormone:")) {
    const hormone = locale.hormones.find(
      (item) => item.id === (topicId as ExploreHormoneTopicId)
    );
    if (!hormone) return null;
    return {
      id: topicId,
      kind: "hormone",
      kindLabel: locale.learningSpace.topicKindLabels.hormone,
      title: hormone.name,
      subtitle: hormone.storyHeadline,
    };
  }

  if (topicId.startsWith("myth:")) {
    const myth = locale.myths.find(
      (item) => item.id === (topicId as ExploreMythTopicId)
    );
    if (!myth) return null;
    return {
      id: topicId,
      kind: "myth",
      kindLabel: locale.learningSpace.topicKindLabels.myth,
      title: myth.topicTag,
      subtitle: myth.myth,
    };
  }

  if (topicId.startsWith("fact:")) {
    const fact = locale.facts.find(
      (item) => item.id === (topicId as ExploreFactTopicId)
    );
    if (!fact) return null;
    return {
      id: topicId,
      kind: "fact",
      kindLabel: locale.learningSpace.topicKindLabels.fact,
      title: fact.category,
      subtitle: fact.headline,
    };
  }

  return null;
}
