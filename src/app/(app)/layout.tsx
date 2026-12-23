import { AppShell } from "@/components/layout/AppShell";

import { hasDeveloperAccess } from "@/lib/developer-access";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  return <AppShell developer={await hasDeveloperAccess()}>{children}</AppShell>;
}
