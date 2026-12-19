import { clerkClient, clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/start(.*)",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/code-eingabe(.*)",
  "/datenschutz",
  "/kontakt",
  "/impressum",
  "/nutzungsbedingungen",
  "/demo(.*)",
  "/banklehre(.*)",
  "/praxisfaelle(.*)",
  "/kundengespraech(.*)",
  "/admin(.*)",
  "/api/admin/(.*)",
  "/api/validate-access",
  "/api/register",
  "/api/demo-register",
  "/api/demo-access",
  "/api/pilot-feedback",
  "/api/contact",
  "/api/kyc-chat",
  "/api/simulation/(.*)",
  "/sitemap.xml",
  "/robots.txt",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) return;

  // Require Clerk login for all protected routes
  const { userId, sessionClaims } = await auth();
  if (!userId) {
    await auth.protect();
    return;
  }

  const metadata = sessionClaims?.publicMetadata as { approved?: boolean } | undefined;
  if (metadata?.approved === true) return;

  // Clerk session tokens can lag behind a metadata update or omit this claim.
  // Read the server-side approval before redirecting an authenticated user.
  try {
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    if (user.publicMetadata.approved === true) return;
  } catch (error) {
    console.error("Unable to check Clerk access approval", error);
    return new NextResponse("Die Zugangsfreigabe kann gerade nicht geprüft werden. Bitte versuche es erneut.", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  return NextResponse.redirect(new URL("/code-eingabe", req.url));
});

export const config = {
  // Exclude Next.js internals, static assets, and all public media files.
  // Static files in public/ must never go through auth middleware.
  // Personal video links use their own token lookup.
  matcher: [
    "/((?!v/|_next/static|_next/image|favicon\\.ico|sitemap\\.xml|robots\\.txt|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|woff2?|ttf|otf|eot|mp4|pdf|csv|zip)).*)",
  ],
};
