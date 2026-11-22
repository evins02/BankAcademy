import { generatedTextInstruction } from "@/lib/i18n/generated-text";
import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { isMitarbeiter } from "@/lib/getUserRole";
import { requireAuth } from "@/lib/requireAuth";

export const runtime = "edge";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const client = new Anthropic();

type Verdict = "RICHTIG" | "TEILWEISE" | "FALSCH";

interface AiResult {
  verdict: Verdict;
  richtig: string;
  fehlt: string;
  ideal: string;
}

const FALLBACK: AiResult = {
  verdict: "TEILWEISE",
  richtig: "Deine Antwort wurde gespeichert.",
  fehlt: "Vergleiche deine Antwort mit der Erklärung unten.",
  ideal: "Lies die Erklärung sorgfältig durch.",
};

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
};

function jsonNoStore(body: unknown) {
  return NextResponse.json(body, { headers: NO_STORE_HEADERS });
}

export async function POST(req: NextRequest) {
  const unauth = await requireAuth(req);
  if (unauth) return unauth;
  const { feedback, studentText, lang } = await req.json();

  const fallback = lang === "fr" ? {
    verdict: "TEILWEISE",
    richtig: "Ta réponse a été enregistrée.",
    fehlt: "Compare ta réponse avec l’explication ci-dessous.",
    ideal: "Lis attentivement l’explication.",
  } : FALLBACK;

  if (!studentText?.trim()) {
    return jsonNoStore(fallback);
  }

  const profi = await isMitarbeiter();
  const rolle = profi ? "Mitarbeitenden" : "Lernenden";
  const coach = profi
    ? "Du bist ein Banking-Fachcoach für erfahrene Bankmitarbeitende. Bewerte die Antwort sachlich und direkt."
    : "Du bist ein Banklehr-Coach. Bewerte die Antwort des Lernenden sachlich und konstruktiv.";
  const hinweis = profi
    ? "- Wenn die Antwort sehr gut ist: fehlt = \"Vollständig – nichts Wesentliches fehlt.\""
    : "- Wenn die Antwort sehr gut ist: fehlt = \"Vollständig – nichts Wesentliches fehlt.\"\n- Wenn der Lernende etwas überspringt oder nur oberflächlich antwortet, weise im fehlt-Feld darauf hin, dass das Verständnis der Begründungen im echten Bankalltag und in der Prüfung entscheidend ist";

  try {
    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 600,
      messages: [
        {
          role: "user",
          content: `${coach}

Musterlösung: "${feedback}"
Antwort des ${rolle}: "${studentText}"

Antworte ausschliesslich mit einem JSON-Objekt (kein Markdown, keine Codeblöcke, keine Erklärungen darum):
{"verdict":"RICHTIG"|"TEILWEISE"|"FALSCH","richtig":"Was korrekt erfasst wurde (1-2 Sätze) – schreibe '–' falls nichts korrekt war","fehlt":"Was fehlt oder ist ungenau (1-2 Sätze)","ideal":"Die ideale Kurz-Antwort (1-2 Sätze)"}

Regeln zur Einstufung (verdict) – bewerte grosszügig, nicht pedantisch:
- RICHTIG: Der wichtigste Kernpunkt (die Hauptaussage) der Musterlösung wurde genannt und ist korrekt – auch wenn kurz, in eigenen Worten, ohne Gesetzesartikel oder ohne jedes Detail/jeden Nebenaspekt. Wenn das Wesentliche stimmt, gilt die Antwort als vollständig richtig (RICHTIG), auch wenn untergeordnete Details fehlen.
- TEILWEISE: Der Kernpunkt fehlt, ist nur andeutungsweise erkennbar, oder ist ungenau/missverständlich formuliert – aber nichts Genanntes ist grob falsch.
- FALSCH: Mindestens eine Aussage ist inhaltlich falsch, oder die Antwort geht am Thema vorbei bzw. beantwortet die Frage nicht.
- Bewerte grosszügig nach dem Wesentlichen, nicht nach Vollständigkeit jedes Details, nicht nach Wortwahl, Stil oder fehlenden Gesetzeszitaten. Im Zweifel (Kernaussage stimmt, nur Nebensächliches fehlt) lieber RICHTIG als TEILWEISE vergeben.
- Halte jedes Feld auf maximal 2 kurze Sätze
${hinweis}
${generatedTextInstruction(lang) || "- Deutsch, Schweizer Schreibweise"}`,
        },
      ],
    });

    const raw = (message.content[0] as { type: string; text: string }).text?.trim() ?? "";
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0]) as AiResult;
        if (parsed.richtig && parsed.fehlt && parsed.ideal) {
          const validVerdicts: Verdict[] = ["RICHTIG", "TEILWEISE", "FALSCH"];
          const verdict = validVerdicts.includes(parsed.verdict) ? parsed.verdict : "TEILWEISE";
          return jsonNoStore({ ...parsed, verdict });
        }
      } catch {
        // fall through to fallback
      }
    }
    return jsonNoStore({ ...fallback, error: true });
  } catch {
    return jsonNoStore({ ...fallback, error: true });
  }
}
