export function generatedTextInstruction(lang: unknown): string {
  if (lang === "fr") {
    return "\n\nUtilise exclusivement le français de Suisse pour les textes visibles. Vouvoie la personne dans les dialogues. Conserve les clés JSON, les valeurs d’énumération et les marqueurs du format demandé.";
  }
  if (lang === "it") {
    return "\n\nUsa esclusivamente l’italiano della Svizzera per i testi visibili. Usa il Lei nei dialoghi. Mantieni le chiavi JSON, i valori enumerati e i marcatori del formato richiesto.";
  }
  return "";
}
