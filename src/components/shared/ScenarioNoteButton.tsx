"use client";

import { useEffect, useState } from "react";
import { getNotes, SCENARIO_NOTES_CHANGED } from "@/lib/notesData";
import { StickyNote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/LanguageContext";

interface ScenarioNoteButtonProps {
  scenarioId: string;
  onClick: () => void;
}

export function ScenarioNoteButton({ scenarioId, onClick }: ScenarioNoteButtonProps) {
  const { t } = useLanguage();
  const [hasNote, setHasNote] = useState(false);

  useEffect(() => {
    function syncNote() {
      setHasNote(Boolean(getNotes()[scenarioId]?.content?.trim()));
    }

    syncNote();
    window.addEventListener(SCENARIO_NOTES_CHANGED, syncNote);
    return () => window.removeEventListener(SCENARIO_NOTES_CHANGED, syncNote);
  }, [scenarioId]);

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      className={hasNote ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100" : "border-primary/30 text-primary"}
      onClick={onClick}
    >
      <StickyNote size={14} aria-hidden="true" />
      {hasNote ? t.activeRecall.editNote : t.activeRecall.addNote}
    </Button>
  );
}
