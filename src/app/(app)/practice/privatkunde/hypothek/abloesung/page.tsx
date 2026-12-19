"use client";

import { Header } from "@/components/layout/Header";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { useLanguage } from "@/context/LanguageContext";
import { PracticeSimulationPage } from "@/components/modules/simulation/PracticeSimulationPage";
import type { BriefingCustomer, DifficultyOption } from "@/components/modules/simulation/PracticeBriefingScreen";
import type { Difficulty } from "@/components/modules/simulation/sim-types";

const CUSTOMER: BriefingCustomer = {
  initials: "SM",
  name: "Sandra Meyer",
  statusLabel: "Interessentin (Bankwechsel)",
  fields: [
    { label: "Alter", value: "38 Jahre" },
    { label: "Beruf", value: "Projektleiterin" },
    { label: "Wohnort", value: "Zürich-Höngg" },
    { label: "Kinder", value: "2 (8 und 11 Jahre)" },
    { label: "Hypothek aktuell", value: "CHF 650'000 (PostFinance)" },
    { label: "Aktueller Zins", value: "2.8% · Festhypothek" },
    { label: "Restlaufzeit", value: "8 Monate" },
    { label: "Anliegen", value: "Ablösung / Bankwechsel" },
  ],
  mood: { label: "Abwägend", colorClass: "text-blue-600", dotClass: "bg-blue-500" },
  alertText:
    "Kundin hat bereits eine Konkurrenzofferte von Raiffeisen (2.1%, 10 Jahre fix). Möchte vergleichen und bei überzeugendem Angebot wechseln.",
  appointmentLabel: "Erstgespräch · 14:00 Uhr",
};

const DIFFICULTIES: DifficultyOption[] = [
  { key: "einsteiger", dot: "bg-green-500", label: "Einsteiger", description: "Sandra ist offen und wechselbereit bei einem fairen Angebot." },
  { key: "fortgeschritten", dot: "bg-yellow-400", label: "Fortgeschritten", description: "Sandra hat recherchiert und stellt gezielte Fragen zu Kosten und Prozess." },
  { key: "challenge", dot: "bg-red-500", label: "Challenge-Niveau", description: "Sandra verhandelt hart und verweist auf das 2.1%-Angebot von Raiffeisen." },
];

const OPENINGS: Record<Difficulty, string[]> = {
  einsteiger: [
    "Guten Tag. Ich habe bei Ihnen einen Termin wegen meiner Hypothek – ich möchte einen Bankwechsel prüfen.",
    "Hallo, schön. Ich habe von einer Kollegin gehört, dass Sie gute Konditionen anbieten. Ich hätte Interesse.",
  ],
  fortgeschritten: [
    "Guten Tag. Meine Festhypothek bei der PostFinance läuft in acht Monaten aus. Ich möchte vergleichen und brauche konkrete Zahlen.",
    "Guten Tag. Ich habe bei PostFinance 2.8% bezahlt – was können Sie mir anbieten? Ich spreche gerade mit mehreren Banken.",
  ],
  challenge: [
    "Guten Tag. Ich mache es kurz: Raiffeisen hat mir 2.1% auf zehn Jahre angeboten. Können Sie das unterbieten? Und was kostet mich der Wechsel insgesamt?",
    "Guten Tag. Ich habe CHF 650'000 Hypothek, acht Monate Restlaufzeit. Raiffeisen bietet 2.1% für zehn Jahre fix. Was ist Ihr bestes Angebot und welche Kosten fallen an?",
  ],
};

const FRENCH_OPENINGS: Record<Difficulty, string[]> = {
  einsteiger: [
    "Bonjour. J’ai rendez-vous au sujet de mon hypothèque. J’aimerais examiner la possibilité de changer de banque.",
    "Bonjour. Une collègue m’a dit que vous proposiez de bonnes conditions. J’aimerais en savoir plus.",
  ],
  fortgeschritten: [
    "Bonjour. Mon hypothèque à taux fixe chez PostFinance arrive à échéance dans huit mois. J’aimerais comparer les offres et obtenir des chiffres précis.",
    "Bonjour. Mon taux chez PostFinance était de 2,8 %. Que pouvez-vous me proposer ? Je consulte plusieurs banques en ce moment.",
  ],
  challenge: [
    "Bonjour. Je serai brève : Raiffeisen me propose 2,1 % sur dix ans. Pouvez-vous faire mieux ? Et combien me coûterait le changement au total ?",
    "Bonjour. Il me reste huit mois sur mon hypothèque de 650 000 CHF. Raiffeisen me propose un taux fixe de 2,1 % sur dix ans. Quelle est votre meilleure offre et quels frais dois-je prévoir ?",
  ],
};

const ITALIAN_OPENINGS: Record<Difficulty, string[]> = {
  einsteiger: [
    "Buongiorno. Ho un appuntamento per la mia ipoteca. Vorrei valutare un cambio di banca.",
    "Buongiorno. Una collega mi ha detto che offrite buone condizioni. Vorrei saperne di più.",
  ],
  fortgeschritten: [
    "Buongiorno. La mia ipoteca a tasso fisso presso PostFinance scade tra otto mesi. Vorrei confrontare le offerte e avere cifre precise.",
    "Buongiorno. Con PostFinance pagavo il 2,8%. Che cosa può offrirmi? Sto consultando diverse banche.",
  ],
  challenge: [
    "Buongiorno. Sarò breve: Raiffeisen mi offre il 2,1% per dieci anni. Può offrirmi di meglio? Quanto costerebbe il cambio in totale?",
    "Buongiorno. Mi restano otto mesi su un’ipoteca di 650 000 CHF. Raiffeisen offre un tasso fisso del 2,1% per dieci anni. Qual è la sua offerta migliore e quali costi devo prevedere?",
  ],
};

export default function HypothekAbloesung() {
  const { lang, t } = useLanguage();
  return (
    <>
      <Header title={`${t.navItems["Hypotheken"]} – ${t.navItems["Ablösung Fremdbank"]}`} subtitle="Sandra Meyer · Bankwechsel / Offertvergleich" />
      <Breadcrumb
        items={[
          { label: t.navItems["Dashboard"], href: "/dashboard" },
          { label: t.navGroups["Practice"] },
          { label: t.navItems["Privatkundenberater"] },
          { label: t.navItems["Hypotheken"] },
          { label: t.navItems["Ablösung Fremdbank"] },
        ]}
      />
      <PracticeSimulationPage
        apiEndpoint="/api/simulation/practice-hypothek"
        openings={lang === "fr" ? FRENCH_OPENINGS : lang === "it" ? ITALIAN_OPENINGS : OPENINGS}
        customer={CUSTOMER}
        difficulties={DIFFICULTIES}
      />
    </>
  );
}
