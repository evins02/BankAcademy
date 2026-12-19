"use client";

import { SoftFeedbackBanner } from "@/components/shared/SoftFeedbackBanner";
import { useState, useCallback } from "react";
import { NoteModal } from "@/components/shared/NoteModal";
import { LevelSelector } from "./LevelSelector";
import { ScenarioCard } from "./ScenarioCard";
import { FeedbackPanel } from "./FeedbackPanel";
import { LevelComplete, type ScenarioResult } from "./LevelComplete";
import { SK_LEVELS, type LevelNum, type OptionKey } from "@/lib/sparen-konto";
import { useLanguage } from "@/context/LanguageContext";
import { localizeLevels } from "@/lib/translations/utils";
import { SPAREN_KONTO_TRANSLATIONS as SK_TRANSLATIONS } from "@/lib/translations/sparen-konto";
import { LückentextCard } from "@/components/shared/LückentextCard";
import { LückentextResultCard } from "@/components/shared/LückentextResultCard";
import { type LückentextCase, checkLückentextAnswer } from "@/lib/lückentext";
import { useModuleTracking, trackCaseResult } from "@/lib/moduleAnalytics";

type View = "selector" | "playing" | "feedback" | "level-complete";

export function SparenKontoRunner() {
  useModuleTracking("privatkunde-sparen-konto", "Sparen & Konto");

  const { lang } = useLanguage();
  const [completedLevels, setCompletedLevels] = useState<Set<LevelNum>>(new Set());
  const [levelScores, setLevelScores] = useState<Partial<Record<LevelNum, number>>>({});

  const [view, setView] = useState<View>("selector");
  const [activeLevel, setActiveLevel] = useState<LevelNum>(1);
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<OptionKey | null>(null);
  const [isSecondAttempt, setIsSecondAttempt] = useState(false);
  const [sessionResults, setSessionResults] = useState<ScenarioResult[]>([]);
  const [lückentextAnswer, setLückentextAnswer] = useState("");
  const [noteOpen, setNoteOpen] = useState(false);

  const localizedLevels = localizeLevels(SK_LEVELS, lang, SK_TRANSLATIONS);
  const levelConfig = localizedLevels.find((l) => l.level === activeLevel)!;
  const currentScenario = levelConfig.scenarios[scenarioIndex];
  const total = levelConfig.scenarios.length;
  const isLastScenario = scenarioIndex === total - 1;

  const isLt = (c: unknown): c is LückentextCase =>
    typeof c === "object" && c !== null && (c as LückentextCase).type === "lückentext";

  const handleSelectLevel = useCallback((level: LevelNum) => {
    setActiveLevel(level);
    setScenarioIndex(0);
    setSelectedOption(null);
    setIsSecondAttempt(false);
    setSessionResults([]);
    setLückentextAnswer("");
    setView("playing");
  }, []);

  const handleSubmit = useCallback(() => {
    if (!isLt(currentScenario)) {
      if (!selectedOption) return;
      if (!isSecondAttempt && selectedOption !== (currentScenario as { correct: OptionKey }).correct) {
        setIsSecondAttempt(true);
        setSelectedOption(null);
        return;
      }
    }
    setView("feedback");
  }, [currentScenario, selectedOption, isSecondAttempt]);

  const handleNext = useCallback(() => {
    const isLückentext = isLt(currentScenario);
    if (!isLückentext && !selectedOption) return;

    const isCorrect = isLückentext
      ? checkLückentextAnswer(lückentextAnswer, (currentScenario as LückentextCase).answer, (currentScenario as LückentextCase).tolerance)
      : selectedOption === (currentScenario as { correct: OptionKey }).correct;
    trackCaseResult("privatkunde-sparen-konto", isCorrect);
    const newResults: ScenarioResult[] = [
      ...sessionResults,
      { scenarioId: currentScenario.id, correct: isCorrect, selectedOption: selectedOption ?? "" },
    ];
    setSessionResults(newResults);

    if (isLastScenario) {
      const score = newResults.filter((r) => r.correct).length;
      setCompletedLevels((prev) => {
        const next = new Set(prev);
        next.add(activeLevel);
        return next;
      });
      setLevelScores((prev) => ({ ...prev, [activeLevel]: score }));
      setView("level-complete");
    } else {
      setScenarioIndex((i) => i + 1);
      setSelectedOption(null);
      setIsSecondAttempt(false);
      setLückentextAnswer("");
      setView("playing");
    }
  }, [selectedOption, currentScenario, sessionResults, isLastScenario, activeLevel, lückentextAnswer]);

  const handleRetry = useCallback(() => {
    setScenarioIndex(0);
    setSelectedOption(null);
    setIsSecondAttempt(false);
    setSessionResults([]);
    setLückentextAnswer("");
    setView("playing");
  }, []);

  const handleGoToSelector = useCallback(() => {
    setView("selector");
  }, []);

  return (
    <div className="flex-1 overflow-y-auto p-6">
      {view === "selector" && (
        <LevelSelector
          completedLevels={completedLevels}
          levelScores={levelScores}
          onSelectLevel={handleSelectLevel}
        />
      )}

      {view === "playing" && isSecondAttempt && <SoftFeedbackBanner />}

      {view === "playing" && currentScenario && (
        isLt(currentScenario) ? (
          <LückentextCard
            c={currentScenario}
            caseIndex={scenarioIndex}
            total={total}
            levelLabel={levelConfig.label}
            badgeVariant={levelConfig.badgeVariant}
            answer={lückentextAnswer}
            onAnswerChange={setLückentextAnswer}
            onSubmit={handleSubmit}
          />
        ) : (
          <ScenarioCard
            scenario={currentScenario}
            scenarioIndex={scenarioIndex}
            total={total}
            selectedOption={selectedOption}
            onSelect={setSelectedOption}
            onSubmit={handleSubmit}
            onOpenNote={() => setNoteOpen(true)}
          />
        )
      )}

      {view === "feedback" && currentScenario && (selectedOption || isLt(currentScenario)) && (
        isLt(currentScenario) ? (
          <LückentextResultCard
            c={currentScenario}
            studentAnswer={lückentextAnswer}
            isCorrect={checkLückentextAnswer(lückentextAnswer, currentScenario.answer, currentScenario.tolerance)}
            caseIndex={scenarioIndex}
            total={total}
            levelLabel={levelConfig.label}
            badgeVariant={levelConfig.badgeVariant}
            isLastCase={isLastScenario}
            nextLabel={isLastScenario ? "Level abschliessen" : undefined}
            onNext={handleNext}
          />
        ) : (
          <FeedbackPanel
            scenario={currentScenario}
            selectedOption={selectedOption!}
            scenarioIndex={scenarioIndex}
            total={total}
            isLastScenario={isLastScenario}
            onNext={handleNext}
          />
        )
      )}

      {view === "level-complete" && (
        <LevelComplete
          level={activeLevel}
          results={sessionResults}
          onNext={handleGoToSelector}
          onRetry={handleRetry}
        />
      )}

      {noteOpen && currentScenario && (
        <NoteModal
          scenarioId={`sparen-konto-${currentScenario.id}`}
          moduleId="privatkunde-sparen-konto"
          moduleName="Sparen & Konto"
          onClose={() => setNoteOpen(false)}
        />
      )}
    </div>
  );
}
