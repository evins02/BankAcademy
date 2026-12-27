"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { Header } from "@/components/layout/Header";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { AiSimulationPage } from "@/components/modules/simulation/AiSimulationPage";
import { AnnualReviewSimulation } from "@/components/modules/simulation/AnnualReviewSimulation";

const INVITE_STORAGE_KEY = "bankacademy-demo-conversation";

export function InvitedConversation({ token, expiresAt, accountOpening }: {
  token: string;
  expiresAt: number;
  accountOpening: boolean;
}) {
  const { t } = useLanguage();
  const account = t.modules.privatkunde.simulationKontoeröffnung;

  useEffect(() => {
    try {
      sessionStorage.setItem(INVITE_STORAGE_KEY, JSON.stringify({ token, expiresAt }));
    } catch {}
  }, [token, expiresAt]);

  if (!accountOpening) return <AnnualReviewSimulation demo />;

  return (
    <>
      <Header title={account.title} subtitle={account.subtitle} />
      <Breadcrumb items={[{ label: "Demo", href: "/demo" }, { label: account.title }]} />
      <AiSimulationPage backToDemo />
    </>
  );
}

export function InvitedConversationCards() {
  const { t } = useLanguage();
  const [href, setHref] = useState<string | null>(null);
  useEffect(() => {
    try {
      const invite = JSON.parse(sessionStorage.getItem(INVITE_STORAGE_KEY) ?? "null");
      if (invite && invite.expiresAt > Date.now() && /^[A-Za-z0-9_-]{32}$/.test(invite.token)) {
        setHref(`/demo/gespraech/${invite.token}`);
      }
    } catch {}
  }, [setHref]);

  if (!href) return null;

  const account = t.modules.privatkunde.simulationKontoeröffnung;
  return (
    <section className="mb-8">
      <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-text-secondary">{t.catalog.simulation}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href={`${href}?fall=kontoeroeffnung`} className="rounded-xl border border-border bg-surface p-5 shadow-card hover:border-primary">
          <h3 className="font-bold text-text-primary">{account.title}</h3>
          <p className="mt-1 text-sm text-text-secondary">{account.subtitle}</p>
        </Link>
        <Link href={href} className="rounded-xl border border-border bg-surface p-5 shadow-card hover:border-primary">
          <h3 className="font-bold text-text-primary">{t.navItems["Jahresgespräch"]}</h3>
          <p className="mt-1 text-sm text-text-secondary">{t.catalog.annualReviewGoal}</p>
        </Link>
      </div>
    </section>
  );
}
