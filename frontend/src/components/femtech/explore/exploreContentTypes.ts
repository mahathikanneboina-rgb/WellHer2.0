import type {
  ExploreFactTopicId,
  ExploreHormoneTopicId,
  ExploreMythTopicId,
  ExplorePhaseTopicId,
} from "@/types/femtech";

export interface ExplorePhaseContent {
  id: ExplorePhaseTopicId;
  orderLabel: string;
  name: string;
  windowLabel: string;
  hookLine: string;
  whatHappens: string;
  hormoneShift: string;
  experiences: [string, string, string];
  gentleCare: [string, string, string];
  educationalNote: string;
}

export interface ExploreHormoneContent {
  id: ExploreHormoneTopicId;
  name: string;
  symbol: string;
  roleTag: string;
  origin: string;
  storyHeadline: string;
  visualStory: string;
  rhythmNote: string;
}

export interface ExploreMythFactContent {
  id: ExploreMythTopicId;
  topicTag: string;
  myth: string;
  fact: string;
  whyItMatters: string;
}

export interface ExploreDidYouKnowContent {
  id: ExploreFactTopicId;
  category: string;
  headline: string;
  detail: string;
}

export interface ExploreLocaleContent {
  nav: {
    backToCyclher: string;
    calendarLink: string;
    journalLink: string;
    insightsLink: string;
  };
  hero: {
    eyebrow: string;
    titleStart: string;
    titleHighlight: string;
    subtitle: string;
    educationalBadge: string;
    languageLabel: string;
    languageSavedHint: string;
  };
  learningSpace: {
    eyebrow: string;
    title: string;
    subtitle: string;
    continueLabel: string;
    continueCta: string;
    continueEmpty: string;
    recentLabel: string;
    recentEmpty: string;
    clearRecent: string;
    savedLabel: string;
    savedEmpty: string;
    removeSaved: string;
    saveButton: string;
    savedButton: string;
    syncLoading: string;
    syncError: string;
    topicKindLabels: {
      phase: string;
      hormone: string;
      myth: string;
      fact: string;
    };
  };
  cycleSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    waveCaption: string;
    whatHappensHeading: string;
    hormoneShiftHeading: string;
    experiencesHeading: string;
    gentleCareHeading: string;
    activeTag: string;
    selectPrompt: string;
  };
  phases: [
    ExplorePhaseContent,
    ExplorePhaseContent,
    ExplorePhaseContent,
    ExplorePhaseContent,
  ];
  hormoneSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    originLabel: string;
    rhythmLabel: string;
  };
  hormones: [
    ExploreHormoneContent,
    ExploreHormoneContent,
    ExploreHormoneContent,
    ExploreHormoneContent,
  ];
  mythSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    mythBadge: string;
    factBadge: string;
    revealButton: string;
    hideButton: string;
  };
  myths: [
    ExploreMythFactContent,
    ExploreMythFactContent,
    ExploreMythFactContent,
    ExploreMythFactContent,
    ExploreMythFactContent,
    ExploreMythFactContent,
  ];
  didYouKnowSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    exploreMoreButton: string;
    factCounterLabel: string;
  };
  facts: [
    ExploreDidYouKnowContent,
    ExploreDidYouKnowContent,
    ExploreDidYouKnowContent,
    ExploreDidYouKnowContent,
    ExploreDidYouKnowContent,
    ExploreDidYouKnowContent,
  ];
  careSection: {
    eyebrow: string;
    title: string;
    balanceTitle: string;
    balanceSummary: string;
    balancePoints: [string, string, string];
    seekCareTitle: string;
    seekCareSubtitle: string;
    seekCarePoints: [string, string, string, string];
    journalCta: string;
    calendarCta: string;
  };
  disclaimer: {
    title: string;
    body: string;
    notePrivacy: string;
  };
  references: {
    title: string;
    description: string;
    womensHealth: string;
    nhs: string;
    clevelandClinic: string;
  };
}
