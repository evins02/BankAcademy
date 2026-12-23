"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MANDATE_TRANSFER_TITLE } from "@/lib/mandate-transfer-simulation";
import { Header } from "@/components/layout/Header";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { useLanguage } from "@/context/LanguageContext";
import { PracticeSimulationPage } from "@/components/modules/simulation/PracticeSimulationPage";
import type { BriefingCustomer, DifficultyOption } from "@/components/modules/simulation/PracticeBriefingScreen";
import type { Difficulty } from "@/components/modules/simulation/sim-types";

const CUSTOMER: BriefingCustomer = {
  initials: "MS",
  name: "Markus Steiner",
  statusLabel: "Bestandeskunde · 12 Jahre",
  fields: [
    { label: "Alter", value: "45 Jahre" },
    { label: "Beruf", value: "Techniker / Angestellter" },
    { label: "Wohnort", value: "Winterthur" },
    { label: "Portfolio", value: "CHF 280’000" },
    { label: "Allokation", value: "60% Aktien · 30% Obl. · 10% Cash" },
    { label: "Rendite Ziel", value: "4–5% p.a." },
    { label: "Rendite IST", value: "–2% (letztes Jahr)" },
    { label: "Anliegen", value: "Jahresgespräch / Performance-Review" },
  ],
  mood: { label: "Angespannt", colorClass: "text-amber-600", dotClass: "bg-amber-500" },
  alertText:
    "Langjähriger Kunde ist enttäuscht über die Performance. Erwähnte in der Terminnotiz, dass er Vergleiche mit anderen Banken angestellt hat.",
  appointmentLabel: "Jahresgespräch · 10:00 Uhr",
};

const DIFFICULTIES: DifficultyOption[] = [
  { key: "einsteiger", dot: "bg-green-500", label: "Einsteiger", description: "Markus ist enttäuscht aber offen für Erklärungen." },
  { key: "fortgeschritten", dot: "bg-yellow-400", label: "Fortgeschritten", description: "Markus ist kritisch und erwartet klare Antworten." },
  { key: "challenge", dot: "bg-red-500", label: "Challenge-Niveau", description: "Markus vergleicht mit Konkurrenz und erwägt Portfolio-Abzug." },
];

const OPENINGS: Record<Difficulty, string[]> = {
  einsteiger: [
    "Guten Morgen. Ich bin etwas früh – ich hoffe das ist in Ordnung. Ich wollte das Jahresgespräch nicht verpassen.",
    "Guten Tag. Ich freue mich, dass wir uns heute Zeit nehmen. Ich hätte ein paar Fragen zu meinem Portfolio.",
  ],
  fortgeschritten: [
    "Guten Morgen. Ich muss ehrlich sagen, ich bin nicht ganz zufrieden mit dem letzten Jahr. Die Performance hat mich überrascht – und nicht positiv.",
    "Guten Tag. Ich schaue mir die Zahlen an und verstehe ehrlich gesagt nicht, wie wir bei dieser Marktlage so abgeschnitten haben. Können Sie mir das erklären?",
    "Guten Morgen. Bevor wir anfangen – ich habe mit einem Bekannten gesprochen. Der war bei einer anderen Bank und hat ganz andere Zahlen gesehen.",
  ],
  challenge: [
    "Guten Morgen. Ich komme direkt zum Punkt: Minus zwei Prozent letztes Jahr. Mein Bekannter hat bei der ZKB sechs Prozent gemacht. Ich erwarte heute eine sehr gute Erklärung.",
    "Guten Tag. Minus zwei Prozent bei einem Portfolio von CHF 280’000 – das sind CHF 5’600 Verlust. Was ist da schiefgelaufen?",
  ],
};

const FRENCH_OPENINGS: Record<Difficulty, string[]> = {
  einsteiger: [
    "Bonjour. Je suis un peu en avance, j’espère que cela ne vous dérange pas. Je tenais à être à l’heure pour notre entretien annuel.",
    "Bonjour. Je suis heureux que nous prenions le temps de nous voir aujourd’hui. J’ai quelques questions sur mon portefeuille.",
  ],
  fortgeschritten: [
    "Bonjour. Pour être honnête, je ne suis pas tout à fait satisfait de l’année dernière. La performance m’a surpris, et pas en bien.",
    "Bonjour. En regardant les chiffres, je ne comprends pas ce résultat au vu de la situation du marché. Pouvez-vous me l’expliquer ?",
    "Bonjour. Avant de commencer, j’ai parlé à une connaissance qui est dans une autre banque. Ses chiffres étaient très différents.",
  ],
  challenge: [
    "Bonjour. J’en viens au fait : moins deux pour cent l’an dernier. Une connaissance a gagné six pour cent à la ZKB. J’attends des explications convaincantes.",
    "Bonjour. Moins deux pour cent sur un portefeuille de 280 000 CHF, c’est une perte de 5 600 CHF. Que s’est-il passé ?",
  ],
};

const ITALIAN_OPENINGS: Record<Difficulty, string[]> = {
  einsteiger: [
    "Buongiorno. Sono un po’ in anticipo, spero che non sia un problema. Tenevo a non perdere il nostro colloquio annuale.",
    "Buongiorno. Mi fa piacere che oggi abbiamo tempo per parlarne. Ho alcune domande sul mio portafoglio.",
  ],
  fortgeschritten: [
    "Buongiorno. A dire il vero, non sono del tutto soddisfatto dell’ultimo anno. La performance mi ha sorpreso in negativo.",
    "Buongiorno. Guardando i numeri, non capisco questo risultato alla luce dell’andamento del mercato. Può spiegarmelo?",
    "Buongiorno. Prima di cominciare, ho parlato con un conoscente che si serve di un’altra banca e ha ottenuto risultati molto diversi.",
  ],
  challenge: [
    "Buongiorno. Vado dritto al punto: meno due per cento l’anno scorso. Un conoscente ha guadagnato il sei per cento alla ZKB. Mi aspetto una spiegazione convincente.",
    "Buongiorno. Meno due per cento su un portafoglio di 280 000 CHF significa una perdita di 5 600 CHF. Che cosa è successo?",
  ],
};

export default function JahresgespraechAnlagePage() {
  const { lang, t } = useLanguage();
  return (
    <>
      <Header title={`${t.navSections["Anlageberatung"]} – ${t.navItems["Jahresgespräch"]}`} subtitle="Markus Steiner · Performance-Review" />
      <Breadcrumb
        items={[
          { label: t.navItems["Dashboard"], href: "/dashboard" },
          { label: t.navGroups["Practice"] },
          { label: t.navItems["Privatkundenberater"] },
          { label: t.navSections["Anlageberatung"] },
          { label: t.navItems["Jahresgespräch"] },
        ]}
      />
      <div className="px-6 pt-4">
        <Button asChild variant="secondary">
          <Link href="/practice/privatkunde/schwieriges-gespraech/teiluebertrag">{MANDATE_TRANSFER_TITLE}</Link>
        </Button>
      </div>
      <PracticeSimulationPage
        apiEndpoint="/api/simulation/practice-chat"
        annualReview
        openings={lang === "fr" ? FRENCH_OPENINGS : lang === "it" ? ITALIAN_OPENINGS : OPENINGS}
        customer={CUSTOMER}
        difficulties={DIFFICULTIES}
      />
    </>
  );
}
