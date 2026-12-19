"use client";

import { Header } from "@/components/layout/Header";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { useLanguage } from "@/context/LanguageContext";

export default function PracticeFirmenkunde() {
  const { t } = useLanguage();
  return (
    <>
      <Header title={`${t.navGroups["Practice"]} – ${t.navItems["Firmenkunde"]}`} subtitle={t.navItems["Bald verfügbar"]} />
      <Breadcrumb
        items={[
          { label: t.navItems["Dashboard"], href: "/dashboard" },
          { label: t.navGroups["Practice"] },
          { label: t.navItems["Firmenkunde"] },
        ]}
      />
      <div className="flex flex-1 items-center justify-center p-12 text-center">
        <div>
          <p className="text-2xl font-bold text-text-primary mb-2">{t.navItems["Bald verfügbar"]}</p>
          <p className="text-text-secondary text-sm">{t.practicePlaceholder.corporateClients}</p>
        </div>
      </div>
    </>
  );
}
