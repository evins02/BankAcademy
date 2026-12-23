import type { ConversationMessage } from "@/components/modules/simulation/sim-types";

export interface AnnualReviewPoint {
  excerpt: string;
  explanation: string;
}

export interface AnnualReviewFeedback {
  strength?: AnnualReviewPoint;
  improvement?: AnnualReviewPoint & { suggestion: string };
}

export const annualReviewFeedbackInstruction = `

Zusätzlich ausschliesslich beim Gesprächsabschluss mit finalFeedback:
Ergänze finalFeedback.annualReview mit höchstens einer Stärke (strength) und
einer wichtigsten Verbesserung (improvement). Lass unbelegbare Punkte weg.
Prüfe anhand des tatsächlichen Gesprächsverlaufs:
- Bedarf (needs): Welche relevante offene Frage klärte das Kundenanliegen?
  Kam eine konkrete Produktempfehlung, bevor eine dafür wesentliche Information
  vorlag? Bewerte den Inhalt der Fragen, nicht die Anzahl.
- Roter Faden (thread): Hat der Kunde während eines offenen Punkts tatsächlich
  das Thema gewechselt oder eine Zwischenfrage gestellt? Nur dann bewerte, ob
  der Berater darauf einging und zum offenen Punkt zurückkehrte.
- Kunden abholen (confirmation): Hat der Berater den Bedarf zusammengefasst
  und sich bestätigen lassen, bevor er zur Lösung überging?

Jeder Punkt enthält category (needs, thread oder confirmation), excerpt (ein
kurzer, exakt kopierter Ausschnitt aus einer tatsächlichen Beraterantwort,
ohne Anführungszeichen) und explanation (höchstens zwei kurze Sätze in
Du-Form, konkret und ohne wörtliche Zitate). Für thread ist customerExcerpt
Pflicht: ein exakt kopierter Ausschnitt aus der tatsächlichen Zwischenfrage
oder dem Themenwechsel des Kunden. Ein normales Nachfragen zum gerade
besprochenen Punkt zählt nicht. improvement enthält zusätzlich suggestion:
einen neuen, natürlichen Satz, den die lernende Person im Gespräch sagen
könnte, ohne Anführungszeichen oder Label. Wenn ein früher Fehler später
korrigiert wurde, anerkenne das ausdrücklich und erkläre bei Bedarf, was
früher hätte passieren können. Erfinde keine Gesprächsstelle.
Behalte alle bestehenden Bewertungsfelder, das Scoring und den laufenden
Kundendialog unverändert bei. Ohne belegbare Punkte genügt annualReview: {}.
`;

function findExcerpt(message: ConversationMessage, role: ConversationMessage["role"], excerpt: string) {
  return message?.role === role && typeof message.content === "string" && message.content.includes(excerpt);
}

function readPoint(value: unknown, messages: ConversationMessage[]): AnnualReviewPoint | undefined {
  if (!value || typeof value !== "object") return;
  const { category, excerpt, explanation, customerExcerpt } = value as Record<string, unknown>;
  if (category !== "needs" && category !== "thread" && category !== "confirmation") return;
  if (typeof excerpt !== "string" || !excerpt.trim() || excerpt.length > 250 ||
      typeof explanation !== "string" || !explanation.trim()) return;

  const supported = messages.some((message, index) =>
    findExcerpt(message, "student", excerpt) &&
    (category !== "thread" ||
      (typeof customerExcerpt === "string" && Boolean(customerExcerpt.trim()) &&
        messages.slice(1, index).some((turn) => findExcerpt(turn, "thomas", customerExcerpt))))
  );
  if (supported) return { excerpt, explanation: explanation.trim() };
}

export function validateAnnualReviewFeedback(value: unknown, messages: ConversationMessage[]): AnnualReviewFeedback {
  if (!value || typeof value !== "object") return {};
  const { strength, improvement } = value as Record<string, unknown>;
  const groundedStrength = readPoint(strength, messages);
  const groundedImprovement = readPoint(improvement, messages);
  const suggestion = (improvement as { suggestion?: unknown } | null)?.suggestion;

  return {
    strength: groundedStrength,
    improvement: groundedImprovement && typeof suggestion === "string" && suggestion.trim()
      ? { ...groundedImprovement, suggestion: suggestion.trim() }
      : undefined,
  };
}
