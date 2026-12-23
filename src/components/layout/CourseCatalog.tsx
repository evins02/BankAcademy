"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, MessageSquare } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { useLanguage } from "@/context/LanguageContext";
import { NAV_GROUPS } from "@/lib/constants";
import { PRACTICE_TOPICS } from "@/lib/practice-catalog";

export function CourseCatalog({ topicHref, developer = false }: { topicHref?: string; developer?: boolean }) {
  const { t } = useLanguage();
  const topics = topicHref ? PRACTICE_TOPICS.filter((topic) => topic.href === topicHref) : PRACTICE_TOPICS;
  const title = topicHref ? t.navItems[topics[0].label] ?? topics[0].label : t.catalog.allCourses;

  return (
    <>
      <Header title={title} />
      <div className="flex-1 overflow-y-auto p-4 sm:p-8">
        <div className="mx-auto max-w-5xl space-y-8">
          {!topicHref && NAV_GROUPS.filter((group) => group.apprenticeOnly).map((group) => (
            <section key={group.label}>
              <h2 className="mb-3 text-lg font-bold">{t.navGroups[group.label] ?? group.label}</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {group.items.map((item) => (
                  <div key={item.label} className="rounded-xl border border-border bg-surface p-4">
                    <h3 className="font-semibold">{t.navItems[item.label] ?? item.label}</h3>
                    {item.sections?.map((section) => (
                      <div key={section.label} className="mt-3">
                        {section.label && <p className="text-sm font-medium">{t.navSections[section.label] ?? section.label}</p>}
                        <ul className="mt-1 space-y-1 text-sm">
                          {section.items.map((entry) => (
                            <li key={entry.href}><Link href={entry.href} className="text-primary hover:underline">{t.navItems[entry.label] ?? entry.label}</Link></li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </section>
          ))}
          {topics.map((topic) => (
            <section key={topic.href}>
              {!topicHref && <h2 className="mb-3 text-lg font-bold">{t.navItems[topic.label] ?? topic.label}</h2>}
              <ul className="grid gap-3 sm:grid-cols-2">
                {topic.cases.filter((entry) => developer || !entry.planned).map((entry) => (
                  <li key={entry.href}>
                    <Link href={entry.href} className="group flex h-full items-start gap-3 rounded-xl border border-border bg-surface p-4 shadow-sm transition-colors hover:border-primary focus-visible:outline-primary sm:p-5">
                      <span className="rounded-lg bg-primary-light p-2 text-primary" aria-hidden="true">
                        {entry.format === "simulation" ? <MessageSquare size={18} /> : <BookOpen size={18} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{t.navItems[entry.label] ?? entry.label}</span>
                        <span className="mt-1 block text-sm text-text-secondary">
                          {entry.planned ? t.catalog.planned : entry.format === "simulation" ? t.catalog.simulation : t.catalog.exercise}
                        </span>
                        {entry.learningGoal && <span className="mt-2 block text-sm text-text-primary">{t.catalog[entry.learningGoal]}</span>}
                      </span>
                      <ArrowRight size={16} aria-hidden="true" className="mt-2 shrink-0 text-text-secondary group-hover:text-primary" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
