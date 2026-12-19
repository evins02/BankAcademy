"use client";

import { Header } from "@/components/layout/Header";
import { PracticeSimulationPage } from "@/components/modules/simulation/PracticeSimulationPage";
import type { BriefingCustomer } from "@/components/modules/simulation/PracticeBriefingScreen";
import {
  MANDATE_TRANSFER_OPENING,
  MANDATE_TRANSFER_SCENARIO,
  MANDATE_TRANSFER_TITLE,
} from "@/lib/mandate-transfer-simulation";

const customer: BriefingCustomer = {
  initials: "K",
  name: "Kunde im Vermögensverwaltungsmandat",
  statusLabel: "Langjähriger Kunde einer Schweizer Privatbank",
  fields: [
    { label: "Mandat", value: "Aktive Vermögensverwaltung" },
    { label: "Vergleich", value: "Minderrendite über den vereinbarten Dreijahreszeitraum" },
    { label: "Belegter Beitrag", value: "Tiefere US-Aktiengewichtung als in der Vergleichsstrategie" },
    { label: "Teilübertrag", value: "CHF 2 Millionen an eine andere Bank" },
  ],
  mood: { label: "Ruhig und kritisch", colorClass: "text-amber-600", dotClass: "bg-amber-500" },
  alertText: "Der Teilübertrag ist entschieden. Die Zukunft des restlichen Mandats ist offen.",
  appointmentLabel: "Vermögensverwaltung",
};

const opening = [MANDATE_TRANSFER_OPENING];

export default function MandateTransferPage() {
  return (
    <>
      <Header title={MANDATE_TRANSFER_TITLE} />
      <PracticeSimulationPage
        apiEndpoint="/api/simulation/practice-chat"
        scenario={MANDATE_TRANSFER_SCENARIO}
        openings={{ einsteiger: opening, fortgeschritten: opening, challenge: opening }}
        customer={customer}
        difficulties={[
          { key: "challenge", label: "Private Banking", description: "Teilübertrag und verbleibendes Mandat besprechen.", dot: "bg-red-500" },
        ]}
      />
    </>
  );
}
