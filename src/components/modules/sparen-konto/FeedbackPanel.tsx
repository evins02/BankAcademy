"use client";

import { useLanguage } from "@/context/LanguageContext";
import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SK_LEVELS, type SkScenario, type OptionKey } from "@/lib/sparen-konto";
import { Confetti } from "@/components/shared/Confetti";
import { addXP } from "@/lib/xpData";
import { ActiveRecallPrompt } from "@/components/shared/ActiveRecallPrompt";
import { BegründungsPrompt } from "@/components/shared/BegründungsPrompt";

interface FeedbackPanelProps {
  scenario: SkScenario;
  selectedOption: OptionKey;
  scenarioIndex: number;
  total: number;
  isLastScenario: boolean;
  onNext: () => void;
  onSkip?: () => void;
}

export function FeedbackPanel({
  scenario,
  selectedOption,
  scenarioIndex,
  total,
  isLastScenario,
  onNext,
  onSkip,
}: FeedbackPanelProps) {
  const { t } = useLanguage();
  const isCorrect = selectedOption === scenario.correct;
  const levelConfig = SK_LEVELS.find((l) => l.level === scenario.level)!;
  const xp = isCorrect ? 100 : 10;
  const [showConfetti, setShowConfetti] = useState(isCorrect);
  const [recallDone, setRecallDone] = useState(false);

  useEffect(() => {
    addXP(xp);
    if (!isCorrect) return;
    const t = setTimeout(() => setShowConfetti(false), 1500);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Confetti active={showConfetti} />
      <div className="mx-auto max-w-2xl">
        <div className="rounded-DEFAULT bg-surface p-6 shadow-card">
          <div className="mb-6 flex items-center justify-between">
            <Badge variant={levelConfig.badgeVariant}>
              {t.dashboard.levels[scenario.level]}
            </Badge>
            <div className="flex items-center gap-3">
              <span className="text-xs text-text-secondary">
                {t.scenarioChrome.scenarioCounter.replace("{n}", String(scenarioIndex + 1)).replace("{total}", String(total))}
              </span>
              {onSkip && !isLastScenario && (
                <button onClick={onSkip} className="text-xs text-text-secondary underline underline-offset-2 hover:text-text-primary">
                  {t.activeRecall.skip}
                </button>
              )}
            </div>
          </div>

          <div
            className={cn(
              "mb-6 flex flex-col items-center gap-2 rounded-DEFAULT p-5 animate-scale-in",
              isCorrect ? "bg-primary-light" : "bg-red-50"
            )}
          >
            {isCorrect
              ? <CheckCircle2 size={28} className="text-primary" aria-hidden="true" />
              : <XCircle size={28} className="text-red-700" aria-hidden="true" />}
            <p className={cn("text-xl font-bold", isCorrect ? "text-primary" : "text-red-700")}>
              {isCorrect ? t.scenarioChrome.correctFull : t.scenarioChrome.wrongFull}
            </p>
            {isCorrect && (
              <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-white">
                +{xp} XP
              </span>
            )}
          </div>

          <ActiveRecallPrompt
            feedback={scenario.feedback}
            question={scenario.question}
            caseBriefing={scenario.situation}
            onComplete={() => setRecallDone(true)}
          />
          {recallDone && (
            <>
              <div className="mb-6 flex flex-col gap-2">
                {scenario.options.map((opt) => {
                  const isSelected = opt.key === selectedOption;
                  const isCorrectOpt = opt.key === scenario.correct;
                  return (
                    <div
                      key={opt.key}
                      className={cn(
                        "flex items-start gap-3 rounded-DEFAULT border p-4 text-sm",
                        isCorrectOpt
                          ? "border-2 border-primary bg-primary-light text-text-primary font-medium"
                          : isSelected
                            ? "border-red-300 bg-red-50 text-text-primary animate-shake"
                            : "border-border bg-surface text-text-secondary opacity-30"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                          isCorrectOpt
                            ? "bg-primary text-white"
                            : isSelected
                              ? "bg-red-500 text-white"
                              : "bg-gray-100 text-text-secondary"
                        )}
                      >
                        {opt.key}
                      </span>
                      <span className="flex-1">{opt.text}</span>
                      {isCorrectOpt && (
                        <CheckCircle2 size={14} className="ml-auto shrink-0 self-center text-primary" />
                      )}
                      {isSelected && !isCorrectOpt && (
                        <XCircle size={14} className="ml-auto shrink-0 self-center text-red-500" />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mb-6 rounded-DEFAULT border border-border bg-background p-4">
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                  {t.scenarioChrome.explanationLabel}
                </p>
                <p className="text-sm leading-relaxed text-text-primary">{scenario.feedback}</p>
              </div>

              <BegründungsPrompt explanation={scenario.feedback} />

              <Button onClick={onNext} className="w-full">
                {isLastScenario ? t.scenarioChrome.levelCompleteBtn : t.scenarioChrome.nextScenarioBtn}
                <ChevronRight size={14} />
              </Button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
