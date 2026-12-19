"use client";

import { useLanguage } from "@/context/LanguageContext";
import { ScenarioNoteButton } from "@/components/shared/ScenarioNoteButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SK_LEVELS, type SkScenario, type OptionKey } from "@/lib/sparen-konto";

interface ScenarioCardProps {
  scenario: SkScenario;
  scenarioIndex: number;
  total: number;
  selectedOption: OptionKey | null;
  onSelect: (key: OptionKey) => void;
  onSubmit: () => void;
  onOpenNote: () => void;
}

export function ScenarioCard({
  scenario,
  scenarioIndex,
  total,
  selectedOption,
  onSelect,
  onSubmit,
  onOpenNote,
}: ScenarioCardProps) {
  const { t } = useLanguage();
  const levelConfig = SK_LEVELS.find((l) => l.level === scenario.level)!;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-DEFAULT bg-surface p-6 shadow-card">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <Badge variant={levelConfig.badgeVariant}>
            {t.dashboard.levels[scenario.level]}
          </Badge>
          <ScenarioNoteButton scenarioId={`sparen-konto-${scenario.id}`} onClick={onOpenNote} />
          <span className="text-xs text-text-secondary">
            {t.scenarioChrome.scenarioCounter.replace("{n}", String(scenarioIndex + 1)).replace("{total}", String(total))}
          </span>
        </div>

        <div className="mb-6 rounded-DEFAULT bg-background p-4">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
            {t.scenarioChrome.situationLabel}
          </p>
          <p className="text-sm leading-relaxed text-text-primary">{scenario.situation}</p>
        </div>

        <p className="mb-4 font-semibold text-text-primary">{scenario.question}</p>

        <div className="mb-6 flex flex-col gap-3">
          {scenario.options.map((opt) => (
            <button
              key={opt.key}
              onClick={() => onSelect(opt.key)}
              className={cn(
                "flex items-start gap-3 rounded-DEFAULT border p-4 text-left text-sm transition-colors",
                selectedOption === opt.key
                  ? "border-primary bg-primary-light text-text-primary"
                  : "border-border bg-surface text-text-secondary hover:border-primary/40 hover:bg-primary-light/30 hover:text-text-primary"
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                  selectedOption === opt.key
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-text-secondary"
                )}
              >
                {opt.key}
              </span>
              <span>{opt.text}</span>
            </button>
          ))}
        </div>

        <Button onClick={onSubmit} disabled={selectedOption === null} className="w-full">
          {t.scenarioChrome.confirmBtn}
        </Button>
      </div>
    </div>
  );
}
