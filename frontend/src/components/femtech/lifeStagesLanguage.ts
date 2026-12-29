"use client";

import { useEffect, useState } from "react";
import {
  LIFE_STAGES_LANGUAGE_CODES,
  LIFE_STAGES_LOCALES,
  type LifeStagesLanguage,
  type LifeStagesLocale,
} from "./lifeStagesData";

const STORAGE_KEY = "cyclher_life_stages_language";
const LANGUAGE_CHANGE_EVENT = "cyclher-life-stages-language-change";
function readLanguagePreference(): LifeStagesLanguage {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (
      saved &&
      (LIFE_STAGES_LANGUAGE_CODES as readonly string[]).includes(saved)
    ) {
      return saved as LifeStagesLanguage;
    }
  } catch (error) {
    console.error("Unable to read the CyclHer Life Stages language.", error);
  }
  return "en";
}

export function useLifeStagesLocale(): {
  language: LifeStagesLanguage;
  locale: LifeStagesLocale;
  setLanguage: (language: LifeStagesLanguage) => void;
} {
  const [language, setSelectedLanguage] = useState<LifeStagesLanguage>("en");

  useEffect(() => {
    const updateLanguage = () => setSelectedLanguage(readLanguagePreference());
    updateLanguage();
    window.addEventListener("storage", updateLanguage);
    window.addEventListener(LANGUAGE_CHANGE_EVENT, updateLanguage);
    return () => {
      window.removeEventListener("storage", updateLanguage);
      window.removeEventListener(LANGUAGE_CHANGE_EVENT, updateLanguage);
    };
  }, []);

  const setLanguage = (nextLanguage: LifeStagesLanguage) => {
    setSelectedLanguage(nextLanguage);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextLanguage);
    } catch (error) {
      console.error("Unable to save the CyclHer Life Stages language.", error);
    }
    window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
  };

  return { language, locale: LIFE_STAGES_LOCALES[language], setLanguage };
}
