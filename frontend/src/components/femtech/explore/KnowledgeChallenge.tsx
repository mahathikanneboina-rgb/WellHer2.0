"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  type NarrationLanguage,
  type NarrationSegment,
  useVoiceNarration,
} from "./narration";
import { NarrationBar } from "./NarrationBar";
import { KNOWLEDGE_QUIZ_LOCALES } from "./quizData";

export function KnowledgeChallenge({
  defaultLanguage = "en",
}: {
  defaultLanguage?: NarrationLanguage;
}) {
  const narration = useVoiceNarration(defaultLanguage);
  const { syncLanguageSilently, stop } = narration;
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  // Sync quiz language whenever Explore's top language changes to en/te/hi.
  useEffect(() => {
    syncLanguageSilently(defaultLanguage);
    stop();
  }, [defaultLanguage, syncLanguageSilently, stop]);

  const locale = KNOWLEDGE_QUIZ_LOCALES[narration.selectedLanguage];
  const currentQuestion =
    locale.questions[questionIndex] ?? locale.questions[0];
  const isAnswered = selectedOption !== null;
  const isCorrect = isAnswered && selectedOption === currentQuestion.correctIndex;
  const progressPct = completed
    ? 100
    : Math.round(
        ((questionIndex + (isAnswered ? 1 : 0)) / locale.questions.length) * 100
      );

  const narrationSegments = useMemo<NarrationSegment[]>(() => {
    const items: NarrationSegment[] = [
      {
        id: "quiz-question",
        label: locale.questionPrefix,
        text: currentQuestion.question,
      },
      {
        id: "quiz-options",
        label: `${locale.questionPrefix} ${questionIndex + 1}`,
        text: currentQuestion.options.join(". "),
      },
    ];
    if (isAnswered) {
      items.push({
        id: "quiz-explanation",
        label: isCorrect ? locale.correctBadge : locale.reviewBadge,
        text: `${isCorrect ? locale.correctBadge : locale.reviewBadge}. ${currentQuestion.explanation}`,
      });
    }
    return items;
  }, [currentQuestion, isAnswered, isCorrect, locale, questionIndex]);

  const handleSelectOption = (optionIdx: number) => {
    if (isAnswered) return;
    setSelectedOption(optionIdx);
    if (optionIdx === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    narration.stop();
    if (questionIndex + 1 >= locale.questions.length) {
      setCompleted(true);
      return;
    }
    setQuestionIndex((prev) => prev + 1);
    setSelectedOption(null);
  };

  const handleRestart = () => {
    narration.stop();
    setQuestionIndex(0);
    setSelectedOption(null);
    setScore(0);
    setCompleted(false);
  };

  return (
    <section id="explore-quiz" className="space-y-6">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4A1D3D]">
          {locale.eyebrow}
        </p>
        <h2 className="font-display text-2xl font-semibold text-[#3D1833] sm:text-3xl">
          {locale.title}
        </h2>
        <p className="max-w-2xl text-sm text-[#6E5960]">{locale.subtitle}</p>
      </div>

      <div className="overflow-hidden rounded-[2rem] border border-[#EDE0DE] bg-[#FFFDFC] shadow-[0_14px_34px_-18px_rgba(76,30,68,0.16)]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Editorial Visual Side */}
          <div className="flex flex-col justify-between gap-4 border-b border-[#EDE0DE] bg-gradient-to-br from-[#F9ECEA]/85 via-[#F6E6E7]/75 to-[#F7DFE3]/65 p-5 sm:p-6 lg:col-span-5 lg:border-b-0 lg:border-r">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#EDE0DE] bg-[#FAF4F2] shadow-xs">
              <Image
                src="/femtech/explore/knowledge-challenge.svg"
                alt={locale.title}
                fill
                unoptimized
                sizes="(max-width: 1024px) 100vw, 420px"
                className="object-cover"
              />
            </div>

            <div className="space-y-3 rounded-2xl border border-[#EDE0DE] bg-[#FFFDFC]/90 p-4">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#3D1833]">
                <span>
                  {locale.progressLabel}: {progressPct}%
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#D7B9BE]/60 bg-[#F7DFE3]/55 px-2.5 py-0.5 text-[#4A1D3D]">
                  <Award className="h-3.5 w-3.5 text-[#8F3F5E]" aria-hidden="true" />
                  {locale.scoreLabel}: {score}/{locale.questions.length}
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={locale.progressLabel}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPct}
                className="h-2.5 overflow-hidden rounded-full border border-[#EDE0DE] bg-[#F7E6E7]"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#8F3F5E] via-[#D7B9BE] to-[#4A1D3D] transition-[width] duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="text-[11px] leading-relaxed text-[#6E5960]">
                {locale.disclaimer}
              </p>
            </div>
          </div>

          {/* Interactive Quiz Side */}
          <div className="flex flex-col justify-between gap-5 p-5 sm:p-7 lg:col-span-7">
            {!completed ? (
              <>
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4A1D3D] px-3 py-1 text-xs font-semibold text-[#FFFDFC]">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      {locale.questionPrefix} {questionIndex + 1} /{" "}
                      {locale.questions.length}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {locale.questions.map((q, idx) => (
                        <span
                          key={q.id}
                          aria-hidden="true"
                          className={`h-2 rounded-full transition-all ${
                            idx === questionIndex
                              ? "w-6 bg-[#8F3F5E]"
                              : idx < questionIndex
                                ? "w-2 bg-[#4A1D3D]"
                                : "w-2 bg-[#EDE0DE]"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <NarrationBar
                    segments={narrationSegments}
                    language={narration.selectedLanguage}
                    onLanguageChange={(lang) => narration.setSelectedLanguage(lang)}
                    status={narration.status}
                    availability={narration.availability}
                    voiceName={narration.voiceNames[narration.selectedLanguage]}
                    activeSegmentLabel={narration.activeSegmentLabel}
                    onPlay={narration.play}
                    onPause={narration.pause}
                    onResume={narration.resume}
                    onStop={narration.stop}
                    onReadAlong={narration.startReadAlong}
                    label={locale.listenQuestion}
                    compact
                  />

                  <h3
                    className={`rounded-2xl p-2 font-display text-xl font-semibold leading-snug text-[#3D1833] transition-colors sm:text-2xl ${
                      narration.activeSegmentId === "quiz-question"
                        ? "bg-[#F7DFE3]/55 ring-1 ring-[#8F3F5E]/45"
                        : ""
                    }`}
                  >
                    {currentQuestion.question}
                  </h3>

                  <div
                    className={`space-y-2.5 rounded-2xl transition-colors ${
                      narration.activeSegmentId === "quiz-options"
                        ? "bg-[#F7E6E7]/55 p-1.5 ring-1 ring-[#D7B9BE]/55"
                        : ""
                    }`}
                  >
                    {currentQuestion.options.map((option, optionIdx) => {
                      const chosen = selectedOption === optionIdx;
                      const isAnswer =
                        optionIdx === currentQuestion.correctIndex;
                      let stateClasses =
                        "border-[#EDE0DE] bg-[#FAF4F2] text-[#3D1833] hover:border-[#8F3F5E]/60 hover:bg-[#F7E6E7]";
                      if (isAnswered) {
                        if (isAnswer) {
                          stateClasses =
                            "border-[#4A1D3D] bg-[#F7DFE3]/65 text-[#3D1833] ring-1 ring-[#4A1D3D]/30";
                        } else if (chosen) {
                          stateClasses =
                            "border-[#8F3F5E] bg-[#F7E6E7] text-[#3D1833]";
                        } else {
                          stateClasses =
                            "border-[#EDE0DE] bg-[#FAF4F2]/60 text-[#6E5960]";
                        }
                      }

                      return (
                        <button
                          key={option}
                          type="button"
                          disabled={isAnswered}
                          onClick={() => handleSelectOption(optionIdx)}
                          className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-all disabled:cursor-default ${stateClasses}`}
                        >
                          <span>{option}</span>
                          {isAnswered && isAnswer && (
                            <CheckCircle2
                              className="h-4.5 w-4.5 shrink-0 text-[#4A1D3D]"
                              aria-hidden="true"
                            />
                          )}
                          {isAnswered && chosen && !isAnswer && (
                            <XCircle
                              className="h-4.5 w-4.5 shrink-0 text-[#8F3F5E]"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      role="status"
                      aria-live="polite"
                      className={`space-y-1.5 rounded-2xl border p-4 animate-pop-in ${
                        narration.activeSegmentId === "quiz-explanation"
                          ? "border-[#4A1D3D] bg-[#F7DFE3]/55"
                          : "border-[#D7B9BE]/60 bg-[#F7E6E7]/75"
                      }`}
                    >
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#4A1D3D]">
                        {isCorrect ? locale.correctBadge : locale.reviewBadge}
                      </p>
                      <p className="text-sm leading-relaxed text-[#3D1833]">
                        {currentQuestion.explanation}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    disabled={!isAnswered}
                    onClick={handleNext}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-[#8F3F5E] px-6 py-2.5 text-xs font-semibold text-[#FFFDFC] shadow-xs transition-colors hover:bg-[#3D1833] disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
                  >
                    {questionIndex + 1 >= locale.questions.length
                      ? locale.finishButton
                      : locale.nextButton}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-5 py-6 text-center animate-pop-in">
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#D7B9BE]/65 bg-gradient-to-br from-[#F9ECEA] to-[#F7DFE3] text-[#4A1D3D] shadow-sm">
                  <Award className="h-8 w-8" aria-hidden="true" />
                </span>
                <div className="max-w-md space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F3F5E]">
                    {locale.completeEyebrow}
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#3D1833] sm:text-3xl">
                    {locale.completeTitle}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#6E5960]">
                    {locale.completeBody(score, locale.questions.length)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-[#4A1D3D] px-6 py-2.5 text-xs font-semibold text-[#FFFDFC] transition-colors hover:bg-[#3D1833] sm:text-sm"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  {locale.restartButton}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
