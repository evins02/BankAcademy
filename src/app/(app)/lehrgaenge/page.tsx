import { notFound } from "next/navigation";
import { CourseCatalog } from "@/components/layout/CourseCatalog";
import { hasDeveloperAccess } from "@/lib/developer-access";

export default async function CoursesPage() {
  if (!(await hasDeveloperAccess())) notFound();
  return <CourseCatalog developer />;
}
