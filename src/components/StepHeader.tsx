"use client";

import React from "react";
import { Volume2, Globe2, RotateCcw } from "lucide-react";
import type { LanguageCode, WorkflowStep } from "@/types/swarmitra";
import { getLanguageOption, LANGUAGE_OPTIONS } from "@/lib/languages";
import type { TranslationBundle } from "@/lib/i18n";

interface StepHeaderProps {
  currentStep: WorkflowStep;
  maxReachedStep: WorkflowStep;
  selectedLanguage: LanguageCode;
  translations: TranslationBundle;
  onSelectStep: (step: WorkflowStep) => void;
  onChangeLanguage: (lang: LanguageCode) => void;
  onRequestStartOver: () => void;
}

const STEP_ORDER: readonly WorkflowStep[] = [
  "home",
  "record",
  "confirm",
  "guidance",
  "letter",
];

export function StepHeader({
  currentStep,
  maxReachedStep,
  selectedLanguage,
  translations,
  onSelectStep,
  onChangeLanguage,
  onRequestStartOver,
}: StepHeaderProps) {
  const maxIndex = STEP_ORDER.indexOf(maxReachedStep);
  const currentLang = getLanguageOption(selectedLanguage);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-col gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelectStep("home")}
            className="flex min-w-0 items-center gap-2 text-left cursor-pointer rounded-xl px-1.5 py-1 transition-colors hover:bg-primary-soft/60"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy text-white shadow-sm sm:h-10 sm:w-10">
              <Volume2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-base font-bold tracking-tight text-navy leading-tight sm:text-lg">
                SwarMitra
              </span>
              <span className="block truncate text-xs font-medium text-foreground-muted">
                {currentLang.nativeName} · {currentLang.englishName}
              </span>
            </span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <label htmlFor="header-language-select" className="sr-only">
              {translations.selectLanguageHeading}
            </label>
            <div className="relative flex items-center">
              <Globe2
                className="pointer-events-none absolute left-2.5 h-4 w-4 text-primary sm:left-3"
                aria-hidden="true"
              />
              <select
                id="header-language-select"
                value={selectedLanguage}
                onChange={(e) =>
                  onChangeLanguage(e.target.value as LanguageCode)
                }
                className="min-h-[42px] max-w-[145px] rounded-xl border border-border bg-surface pl-8 pr-2 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary sm:max-w-none sm:pl-9 sm:pr-3 sm:text-sm"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.cardTitle}
                  </option>
                ))}
              </select>
            </div>

            {currentStep !== "home" ? (
              <button
                type="button"
                onClick={onRequestStartOver}
                title={translations.startOver}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-sm font-semibold text-foreground-muted hover:border-primary hover:text-primary cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {translations.startOver}
                </span>
              </button>
            ) : null}
          </div>
        </div>

        <nav aria-label="Application workflow steps">
          <ol className="grid grid-cols-5 gap-1.5 sm:gap-2">
            {STEP_ORDER.map((step, index) => {
              const isCurrent = step === currentStep;
              const isCompleted = index < STEP_ORDER.indexOf(currentStep);
              const isAccessible = index <= maxIndex;
              const label = translations.stepperLabels[step];

              return (
                <li key={step}>
                  <button
                    type="button"
                    disabled={!isAccessible}
                    onClick={() => isAccessible && onSelectStep(step)}
                    aria-current={isCurrent ? "step" : undefined}
                    className={`flex w-full flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-center text-[11px] leading-tight font-semibold transition-colors sm:flex-row sm:gap-2 sm:px-3 sm:py-2 sm:text-sm ${
                      isCurrent
                        ? "bg-primary text-white shadow-sm"
                        : isCompleted
                          ? "bg-accent-soft text-accent border border-accent/30 hover:bg-accent-soft/80 cursor-pointer"
                          : isAccessible
                            ? "bg-surface-muted text-foreground hover:bg-primary-soft/40 cursor-pointer"
                            : "bg-surface-muted/60 text-foreground-muted/60 cursor-not-allowed"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                        isCurrent
                          ? "bg-white text-primary"
                          : isCompleted
                            ? "bg-accent text-white"
                            : "bg-border text-foreground"
                      }`}
                    >
                      {index + 1}
                    </span>
                    <span className="max-w-full break-words">{label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </header>
  );
}
