import { MANDATE_TRANSFER_TITLE } from "@/lib/mandate-transfer-simulation";

export const INVESTMENT_ADVICE_HREF = "/practice/anlagen";

interface PracticeTopic {
  label: string;
  href: string;
  icon: string;
  abteilungen?: string[];
  cases: { label: string; href: string; format?: "simulation" | "exercise"; planned?: true; learningGoal?: "annualReviewGoal" | "mandateTransferGoal" }[];
}

export const PRACTICE_TOPICS: PracticeTopic[] = [
  {
    label: "Anlageberatung & Vermögensverwaltung", href: INVESTMENT_ADVICE_HREF, icon: "TrendingUp",
    abteilungen: ["privatkunde", "anlagekunde"],
    cases: [
      { label: "Jahresgespräch", href: "/practice/privatkunde/schwieriges-gespraech", format: "simulation", learningGoal: "annualReviewGoal" },
      { label: MANDATE_TRANSFER_TITLE, href: "/practice/privatkunde/schwieriges-gespraech/teiluebertrag", format: "simulation", learningGoal: "mandateTransferGoal" },
      { label: "Neues Anlegerprofil", href: "/practice/privatkunde/anlage/anlegerprofil", planned: true },
      { label: "ESG-Anfrage", href: "/practice/privatkunde/anlage/esg", planned: true },
    ],
  },
  {
    label: "Hypotheken & Finanzierung", href: "/practice/finanzierung", icon: "Landmark",
    abteilungen: ["privatkunde", "anlagekunde"],
    cases: [
      { label: "Ablösung Fremdbank", href: "/practice/privatkunde/hypothek/abloesung", format: "simulation" },
      { label: "Erstfinanzierung", href: "/practice/privatkunde/hypothek/erstfinanzierung", planned: true },
    ],
  },
  {
    label: "Konten & Vorsorge", href: "/practice/konten-vorsorge", icon: "Briefcase",
    abteilungen: ["privatkunde", "anlagekunde"],
    cases: [
      { label: "Kontoeröffnung", href: "/privatkunde/basis/simulation-kontoeröffnung", format: "simulation" },
      { label: "3a Beratung", href: "/practice/privatkunde/vorsorge/3a", planned: true },
    ],
  },
  {
    label: "Banking Operations & Kreditabwicklung", href: "/practice/bankbetrieb", icon: "Settings2",
    abteilungen: ["backoffice", "kreditgeschaeft", "credit-office"],
    cases: [
      { label: "Zahlungsverkehr", href: "/backoffice/banking-operations/zahlungsverkehr", format: "exercise" },
      { label: "Mahnwesen", href: "/backoffice/banking-operations/mahnwesen", format: "exercise" },
      { label: "Rating erfassen", href: "/backoffice/credit-operations/rating", format: "exercise" },
      { label: "Firmenkredit prüfen", href: "/backoffice/credit-office/firmenkredit", format: "exercise" },
    ],
  },
  {
    label: "Firmenkundenberater", href: "/practice/firmenkunden", icon: "Building2",
    abteilungen: ["firmenkunde"],
    cases: [{ label: "Firmenkundenberater", href: "/practice/firmenkunde", planned: true }],
  },
  {
    label: "Certify", href: "/practice/zertifizierung", icon: "Award",
    cases: [{ label: "Certify", href: "/practice/certify", planned: true }],
  },
];
