import { createHash, timingSafeEqual } from "node:crypto";

export const dynamic = "force-dynamic";

interface VideoMessage {
  recipient: string;
  bank: string;
  videoUrl: string;
  title?: string;
}

const videoPosters: Partial<Record<string, string>> = {
  "https://61vymurszvu78dbb.public.blob.vercel-storage.com/BankAcademy_Valiant_Final_V3.mp4": "/valiant-video-poster.webp",
  "https://61vymurszvu78dbb.public.blob.vercel-storage.com/BankAcademy_SGKB_Final_V2.mp4": "/sgkb-video-poster.webp",
};
const tokenPattern = /^[a-f0-9]{64}$/;

const ubsTokenDigest = "0cf8e35bbe3372dd1d9dade90f4bd086b02a44aeb942b35f01eda58fa60c7b8a";
const ubsVideoUrl = "https://61vymurszvu78dbb.public.blob.vercel-storage.com/BankAcademy_UBS_Videopitch_Final.mp4";

function findMessage(token: string): VideoMessage | undefined {
  if (!tokenPattern.test(token)) return;
  const configured = process.env.BANKACADEMY_VIDEO_LINKS;
  if (!configured) return;

  try {
    const entries: unknown = JSON.parse(configured);
    if (!entries || typeof entries !== "object" || Array.isArray(entries)) return;

    for (const [key, value] of Object.entries(entries)) {
      if (!tokenPattern.test(key) || !timingSafeEqual(Buffer.from(key), Buffer.from(token))) continue;
      if (!value || typeof value !== "object") return;
      const { recipient, bank, videoUrl, title } = value as Partial<VideoMessage>;
      if (typeof recipient !== "string" || !recipient.trim() ||
          typeof bank !== "string" || !bank.trim() || typeof videoUrl !== "string") return;

      const url = new URL(videoUrl);
      if (url.protocol !== "https:" || url.username || url.password) return;

      return { recipient, bank, videoUrl: url.href, title: typeof title === "string" ? title : undefined };
    }
  } catch {
    // Invalid configuration must not expose a page or its data.
    return;
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character] ?? character);
}

function page(status: number, title: string, content: string, theme?: "ubs") {
  return new Response(`<!doctype html>
<html lang="de-CH">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow, noarchive">
  <title>${escapeHtml(title)}</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; background: #f7f8fa; color: #0d1b4b; font: 1rem/1.55 system-ui, sans-serif; }
    main { width: min(100%, 66rem); margin: auto; padding: clamp(1rem, 4vw, 3rem); }
    .brand { display: flex; align-items: center; gap: .6rem; font-size: 1rem; font-weight: 700; }
    .mark { display: block; width: 32px; height: 32px; overflow: hidden; }
    .mark img { display: block; width: 52px; height: 52px; margin-left: -10px; }
    header { margin-block: clamp(2rem, 5vw, 4rem) 1.5rem; }
    h1 { margin: 0; font-size: clamp(1.9rem, 5vw, 3.4rem); line-height: 1.12; letter-spacing: -.035em; overflow-wrap: anywhere; }
    p { margin: .6rem 0 0; color: #505b70; }
    video { display: block; width: 100%; aspect-ratio: 16 / 9; background: #0d1b4b; border-radius: clamp(.5rem, 2vw, 1rem); }
    footer { margin-top: 1.2rem; font-size: .95rem; color: #505b70; }
    footer strong { color: #0d1b4b; }
    .ubs { background: radial-gradient(ellipse at 95% 0%, #143b4f, transparent 55%), #0a1628; color: #fff; min-height: 100vh; }
    .ubs main { width: min(100%, 72rem); }
    .ubs .brand { padding-bottom: 1.2rem; border-bottom: 1px solid #ffffff29; }
    .ubs .letter { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 23rem); gap: clamp(1.5rem, 5vw, 5rem); align-items: center; margin-block: clamp(1.5rem, 5vw, 3.5rem); }
    .ubs header { margin: 0; }
    .ubs .eyebrow { color: #63e5cd; margin-bottom: .9rem; font-size: .82rem; font-weight: 700; }
    .ubs p, .ubs footer { color: #c5d2e3; }
    .ubs footer { margin-top: 1.5rem; }
    .ubs footer strong { color: white; }
    .ubs video { aspect-ratio: 9 / 16; max-height: 74svh; width: auto; max-width: 100%; margin: auto; border: 1px solid #ffffff29; box-shadow: 0 1rem 3rem #0006; }
    @media (max-width: 42rem) {
      .ubs .letter { display: flex; flex-direction: column; align-items: stretch; }
      .ubs video { width: min(100%, 21rem); max-height: none; }
    }
  </style>
</head>
<body${theme ? ` class="${theme}"` : ""}>
  <main>
    <div class="brand"><span class="mark"><img src="/logo-light.webp" width="52" height="52" alt=""></span>BankAcademy</div>
    ${content}
  </main>
</body>
</html>`, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
      "Referrer-Policy": "no-referrer",
    },
  });
}

export function GET(_request: Request, { params }: { params: { token: string } }) {
  if (tokenPattern.test(params.token) && timingSafeEqual(
    createHash("sha256").update(params.token).digest(),
    Buffer.from(ubsTokenDigest, "hex"),
  )) {
    return page(200, "Persönliche Videobotschaft für UBS | BankAcademy", `<div class="letter">
      <header>
        <p class="eyebrow">Persönliche Videobotschaft für UBS</p>
        <h1>Guten Tag, Herr Aebischer</h1>
        <p>Vielen Dank, dass Sie sich einen Moment Zeit nehmen. In diesem kurzen Video stelle ich Ihnen BankAcademy persönlich vor.</p>
        <footer><strong>Evins Ariaratnam</strong><br>Gründer von BankAcademy</footer>
      </header>
      <video controls playsinline preload="metadata" poster="/ubs-video-poster.webp" aria-label="Persönliche Videobotschaft für UBS">
        <source src="${ubsVideoUrl}" type="video/mp4">
        Ihr Browser unterstützt die Wiedergabe dieses Videos nicht.
      </video>
    </div>`, "ubs");
  }

  const message = findMessage(params.token);
  if (!message) {
    return page(404, "Videobotschaft nicht gefunden | BankAcademy", `<header>
      <h1>Videobotschaft nicht gefunden</h1>
      <p>Dieser Link ist ungültig oder nicht mehr verfügbar.</p>
    </header>`);
  }

  const bank = escapeHtml(message.bank);
  const title = message.title || `BankAcademy – Persönliche Videobotschaft für ${message.bank}`;
  const posterUrl = videoPosters[message.videoUrl];
  const poster = posterUrl ? ` poster="${escapeHtml(posterUrl)}"` : "";
  return page(200, title, `<header>
      <h1>Guten Tag, ${escapeHtml(message.recipient)}</h1>
      <p>Eine persönliche Videobotschaft für ${bank}.</p>
    </header>
    <video controls playsinline preload="metadata"${poster} aria-label="${escapeHtml(title)}">
      <source src="${escapeHtml(message.videoUrl)}" type="video/mp4">
      Dein Browser unterstützt die Wiedergabe dieses Videos nicht.
    </video>
    <footer><strong>Evins Ariaratnam</strong> – Gründer von BankAcademy</footer>`);
}
