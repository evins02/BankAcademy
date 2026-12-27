import { createHash } from "node:crypto";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnnualReviewSimulation } from "@/components/modules/simulation/AnnualReviewSimulation";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "KI-Jahresgespräch | BankAcademy Demo",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const INVITE_HASH = "83b412c7d96273d837f2ef88471494cc54ba5c32d2dba689e47932e07411ece5";
const INVITE_EXPIRES_AT = Date.parse("2027-01-11T00:00:00+01:00");

export default function DemoConversationPage({ params }: { params: { token: string } }) {
  if (
    Date.now() >= INVITE_EXPIRES_AT ||
    !/^[A-Za-z0-9_-]{32}$/.test(params.token) ||
    createHash("sha256").update(params.token).digest("hex") !== INVITE_HASH
  ) {
    notFound();
  }

  return <AnnualReviewSimulation demo />;
}
