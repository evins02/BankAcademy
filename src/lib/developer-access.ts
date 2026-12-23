import "server-only";
import { cache } from "react";
import { currentUser } from "@clerk/nextjs/server";

export const hasDeveloperAccess = cache(async () => {
  try {
    return (await currentUser())?.publicMetadata.bankacademyDeveloper === true;
  } catch {
    return false;
  }
});
