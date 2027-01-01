"use client";

import { useState } from "react";
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from "lucide-react";
import type { LifeStageQuizQuestion } from "@/lib/mentalwellbeing/lifeStageData";

interface BrainQuizProps {
  stageTitle: string;
  questions: readonly LifeStageQuizQuestion[];
}

export function BrainQuiz({ stageTitle, questions }: BrainQuizProps) {
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (acc, q, idx) => (answers[idx] === q.correctIndex ? acc + 1 : acc),
    0
  );
  const progressPercent =
    questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

  return (
    <section
      aria-label="Interactive Brain Knowledge Quiz"
      className="rounded-3xl border border-white/80 bg-white/75 backdrop-blur-lg p-6 sm:p-8 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A68B0]">
            Interactive Review
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E2245] flex items-center gap-2">
            <HelpCircle className="h-6 w-6 text-[#9E6BB8]" aria-hidden="true" />
            Knowledge Check ({stageTitle})
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-[#5E3868]">
            {answeredCount} / {questions.length} answered
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="inline-flex items-center gap-1 rounded-full border border-[#E2CCE0] bg-white px-3 py-1.5 text-xs font-semibold text-[#7A448C] hover:bg-[#FCEFF5] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reset Quiz
            </button>
          )}
        </div>
      </div>

      {/* Progress Indicator */}
      <div
        role="progressbar"
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Quiz completion progress"
        className="h-2 w-full overflow-hidden rounded-full bg-[#F2E2EC]"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#D57AA8] to-[#9E6BB8] transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {questions.map((q, qIdx) => {
          const chosen = answers[qIdx];
          const isAnswered = chosen !== undefined;
          const isUserCorrect = chosen === q.correctIndex;

          return (
            <div
              key={q.question}
              className="rounded-2xl border border-[#EFE0EA] bg-white/95 p-5 space-y-3"
            >
              <p className="text-sm font-semibold text-[#3E2245]">
                {qIdx + 1}. {q.question}
              </p>

              <div className="space-y-2">
                {q.options.map((opt, oIdx) => {
                  const isChosen = chosen === oIdx;
                  const isCorrect = oIdx === q.correctIndex;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                      }
                      className={`w-full text-left rounded-xl border px-3.5 py-2.5 text-xs transition cursor-pointer ${
                        !isAnswered
                          ? "border-[#E6D0E0] bg-white text-[#5E3868] hover:bg-[#FCEFF5]"
                          : isCorrect
                            ? "border-[#B8DEC5] bg-[#EFF8F2] text-[#2B5E40] font-semibold"
                            : isChosen
                              ? "border-[#F0C1D0] bg-[#FDF0F4] text-[#912D4E]"
                              : "border-[#EFE0EA] bg-white text-[#84698B]"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`rounded-xl p-3 text-xs flex items-start gap-2 ${
                    isUserCorrect
                      ? "bg-[#EFF8F2] text-[#2B5E40]"
                      : "bg-[#FDF3F7] text-[#6E3B55]"
                  }`}
                >
                  {isUserCorrect ? (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 mt-0.5 text-[#3F825A]"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="h-4 w-4 shrink-0 mt-0.5 text-[#B45376]"
                      aria-hidden="true"
                    />
                  )}
                  <span>{q.explanation}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {answeredCount === questions.length && (
        <div className="rounded-2xl bg-[#F5EAF9] border border-[#E2CEF0] p-4 space-y-1">
          <p className="text-sm font-semibold text-[#4E2866]">
            Learning Summary: {correctCount} / {questions.length} correct in{" "}
            {stageTitle}
          </p>
          <p className="text-xs text-[#614768]">
            This short quiz is for educational reflection only and does not
            measure or diagnose cognitive ability or mental health.
          </p>
        </div>
      )}
    </section>
  );
}
