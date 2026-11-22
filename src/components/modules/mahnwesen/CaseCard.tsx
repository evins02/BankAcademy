"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScenarioNoteButton } from "@/components/shared/ScenarioNoteButton";
import { MW_LEVELS, type MwCase, type OptionKey } from "@/lib/mahnwesen";
import { useLanguage } from "@/context/LanguageContext";

interface CaseCardProps {
  mwCase: MwCase;
  caseIndex: number;
  total: number;
  selectedOption: OptionKey | null;
  onSelect: (key: OptionKey) => void;
  onSubmit: () => void;
  onOpenNote: () => void;
}

export function CaseCard({
  mwCase,
  caseIndex,
  total,
  selectedOption,
  onSelect,
  onSubmit,
  onOpenNote,
}: CaseCardProps) {
  const { t } = useLanguage();
  const levelConfig = MW_LEVELS.find((l) => l.level === mwCase.level)!;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-DEFAULT bg-surface p-6 shadow-card">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <Badge variant={levelConfig.badgeVariant}>
            Level {mwCase.level} – {levelConfig.label}
          </Badge>
          <ScenarioNoteButton scenarioId={`mahnwesen-${mwCase.id}`} onClick={onOpenNote} />
          <span className="text-xs text-text-secondary">
            {t.scenarioChrome.fallCounter.replace("{n}", String(caseIndex + 1)).replace("{total}", String(total))}
          </span>
        </div>

        <div className="mb-5 rounded-DEFAULT bg-background p-4">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
            {t.scenarioChrome.situationLabel}
          </p>
          <p className="text-sm leading-relaxed text-text-primary">{mwCase.briefing}</p>
        </div>

        <p className="mb-4 font-semibold text-text-primary">{mwCase.question}</p>

        <div className="mb-6 flex flex-col gap-3">
          {mwCase.options.map((opt) => (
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
