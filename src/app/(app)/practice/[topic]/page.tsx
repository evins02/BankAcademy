import { notFound } from "next/navigation";
import { CourseCatalog } from "@/components/layout/CourseCatalog";
import { hasDeveloperAccess } from "@/lib/developer-access";
import { PRACTICE_TOPICS } from "@/lib/practice-catalog";

export default async function PracticeTopicPage({ params }: { params: { topic: string } }) {
  const developer = await hasDeveloperAccess();
  const href = `/practice/${params.topic}`;
  const topic = PRACTICE_TOPICS.find((entry) => entry.href === href);
  if (!topic || (!developer && topic.cases.every((entry) => entry.planned))) notFound();

  return <CourseCatalog topicHref={href} developer={developer} />;
}
