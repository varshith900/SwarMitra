"use client";

import React from "react";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FileText,
  Mic,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { LanguageCode } from "@/types/swarmitra";
import { LANGUAGE_OPTIONS } from "@/lib/languages";
import type { TranslationBundle } from "@/lib/i18n";
import { ActionButton, Card, StatusBanner } from "@/components/ui/Primitives";

interface HomeScreenProps {
  selectedLanguage: LanguageCode;
  translations: TranslationBundle;
  onSelectLanguage: (lang: LanguageCode) => void;
  onGetStarted: () => void;
}

export function HomeScreen({
  selectedLanguage,
  translations,
  onSelectLanguage,
  onGetStarted,
}: HomeScreenProps) {
  const stepIcons = [Mic, Compass, FileText];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-5">
          <Card className="border-primary/20 bg-gradient-to-br from-white via-white to-primary-soft/60">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-[#fdf8ee] px-3.5 py-1 text-xs font-bold tracking-wide text-[#7a5418] sm:text-sm">
                <Sparkles className="h-4 w-4 text-gold" aria-hidden="true" />
                <span>{translations.brandMeaning}</span>
              </div>

              <div className="space-y-2">
                <h1 className="text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
                  {translations.brandName}
                </h1>
                <p className="text-xl font-bold text-foreground sm:text-2xl">
                  &ldquo;{translations.motto}&rdquo;
                </p>
                <p className="text-base text-foreground-muted sm:text-lg">
                  {translations.supportingText}
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-navy">
                {translations.howItWorksHeading}
              </h2>
              <ol className="space-y-3">
                {translations.steps3.map((stepText, idx) => {
                  const Icon = stepIcons[idx] ?? Mic;
                  return (
                    <li
                      key={stepText}
                      className="flex items-start gap-3 rounded-xl border border-border bg-background/70 p-3.5"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy text-white font-bold">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="space-y-0.5">
                        <span className="block text-xs font-bold uppercase tracking-wider text-primary">
                          {idx + 1}
                        </span>
                        <p className="text-base font-semibold text-foreground">
                          {stepText}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <Card>
            <div className="space-y-5">
              <h2 className="text-xl font-bold text-navy">
                {translations.selectLanguageHeading}
              </h2>

              <div
                role="radiogroup"
                aria-label={translations.selectLanguageHeading}
                className="grid grid-cols-1 gap-3.5 sm:grid-cols-2"
              >
                {LANGUAGE_OPTIONS.map((lang) => {
                  const isSelected = lang.code === selectedLanguage;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => onSelectLanguage(lang.code)}
                      className={`flex min-h-[88px] items-center justify-between gap-4 rounded-2xl border-2 p-4 text-left transition-all cursor-pointer ${
                        isSelected
                          ? "border-primary bg-primary-soft/65 shadow-sm"
                          : "border-border bg-surface hover:border-primary/50 hover:bg-primary-soft/25"
                      }`}
                    >
                      <div className="space-y-1">
                        <span className="block text-xl font-bold text-foreground">
                          {lang.cardTitle}
                        </span>
                        <span className="block text-sm font-medium text-foreground-muted">
                          {lang.regionHint} · {lang.code}
                        </span>
                      </div>
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                          isSelected
                            ? "border-primary bg-primary text-white"
                            : "border-border bg-surface text-transparent"
                        }`}
                      >
                        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2">
                <ActionButton
                  variant="accent"
                  fullWidth
                  onClick={onGetStarted}
                  className="py-4 text-lg"
                >
                  <span>{translations.getStarted}</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </ActionButton>
              </div>
            </div>
          </Card>

          <StatusBanner
            tone="info"
            title={translations.privacyHeading}
            icon={<ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" />}
          >
            <p className="font-medium text-foreground">
              {translations.privacySession}
            </p>
            <p className="mt-1 text-foreground-muted">
              {translations.privacyAiNotice}
            </p>
          </StatusBanner>
        </div>
      </div>
    </div>
  );
}
