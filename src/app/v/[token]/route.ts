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

const ubsReplacementUrl = "https://61vymurszvu78dbb.public.blob.vercel-storage.com/BankAcademy_UBS_Videopitch_Final.mp4?revision=7b66a44";
const ubsTokenDigest = "0cf8e35bbe3372dd1d9dade90f4bd086b02a44aeb942b35f01eda58fa60c7b8a";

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
    .ubs .eyebrow { color: #63e5cd; margin-bottom: .9rem; font-size: .82rem; font-weight: 700; }
    .ubs p, .ubs footer { color: #c5d2e3; }
    .ubs footer { margin-top: 1.5rem; }
    .ubs footer strong { color: white; }
    .ubs header { max-width: 38rem; margin-block: clamp(2rem, 6vw, 5rem); }
    .ubs .letter { display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; gap: clamp(1.25rem, 3vw, 2rem); margin-block: clamp(1.5rem, 4vw, 2.5rem); overflow-anchor: none; }
    .ubs .letter > header { margin: 0; text-align: center; max-width: 46rem; }
    .ubs .ubs-pitch-video { aspect-ratio: 16 / 9; width: min(100%, 64rem, 124svh); height: auto; max-width: 100%; margin: 0 auto; object-fit: contain; object-position: center; border: 1px solid #ffffff29; box-shadow: 0 1rem 3rem #0006; }
    .ubs .ubs-pitch-video[data-layout="portrait"] { aspect-ratio: 9 / 16; width: min(100%, 23rem, 39svh); object-fit: cover; }
    .ubs .ubs-pitch-video:fullscreen { width: 100%; height: 100%; max-width: none; aspect-ratio: auto; object-fit: contain; border-radius: 0; }
    .ubs .ubs-pitch-video:-webkit-full-screen { width: 100%; height: 100%; max-width: none; aspect-ratio: auto; object-fit: contain; border-radius: 0; }
    @media (max-width: 42rem) {
      .ubs .letter { gap: 1.25rem; }
      .ubs .ubs-pitch-video { width: 100%; }
      .ubs .ubs-pitch-video[data-layout="portrait"] { width: min(100%, 21rem); }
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
    // Keep the unavailable state until an actual hosted video has been configured.
    const configured = process.env.BANKACADEMY_UBS_VIDEO_URL || ubsReplacementUrl;
    let ubsVideoUrl: string | undefined;
    try {
      if (configured) {
        const url = new URL(configured);
        if (url.protocol === "https:" && !url.username && !url.password) ubsVideoUrl = url.href;
      }
    } catch {
      // Invalid URL: do not expose a broken video player.
    }
    if (!ubsVideoUrl) {
      return page(200, "Persönliche Nachricht für UBS | BankAcademy", `<header>
        <p class="eyebrow">Persönliche Nachricht für UBS</p>
        <h1>Guten Tag, Herr Aebischer</h1>
        <p>Die Videobotschaft ist derzeit nicht verfügbar.</p>
        <footer><strong>Evins Ariaratnam</strong><br>Gründer von BankAcademy</footer>
      </header>`, "ubs");
    }
    return page(200, "Persönliche Videobotschaft für UBS | BankAcademy", `<div class="letter">
      <header>
        <p class="eyebrow">Persönliche Videobotschaft für UBS</p>
        <h1>Guten Tag, Herr Aebischer</h1>
        <p>Vielen Dank, dass Sie sich einen Moment Zeit nehmen. In diesem kurzen Video stelle ich Ihnen BankAcademy persönlich vor.</p>
        <footer><strong>Evins Ariaratnam</strong><br>Gründer von BankAcademy</footer>
      </header>
      <video id="ubs-pitch-video" class="ubs-pitch-video" controls playsinline preload="metadata" poster="/ubs-video-poster.webp" aria-label="Persönliche Videobotschaft für UBS">
        <source src="${escapeHtml(ubsVideoUrl)}" type="video/mp4">
        Ihr Browser unterstützt die Wiedergabe dieses Videos nicht.
      </video>
    </div>
    <script>
      (() => {
        const video = document.getElementById("ubs-pitch-video");
        if (!(video instanceof HTMLVideoElement)) return;

        const demoStart = 23.7;
        const demoEnd = 38.6;
        function updateLayout(time = video.currentTime) {
          // The edited landscape source contains a centered, 9:16 presenter segment.
          // An older portrait-only source stays portrait, even at the demo timestamps.
          const landscapeSource = video.videoHeight > 0 && video.videoWidth / video.videoHeight > 1.4;
          const showDemo = landscapeSource && time >= demoStart && time < demoEnd;
          const layout = showDemo ? "landscape" : "portrait";
          if (video.dataset.layout !== layout) video.dataset.layout = layout;
        }

        const updateFromTime = () => updateLayout();
        for (const event of ["loadedmetadata", "loadeddata", "timeupdate", "seeking", "seeked", "pause", "ended", "emptied"]) {
          video.addEventListener(event, updateFromTime);
        }
        updateFromTime();

        // Use the presented frame's media time to match the edits without pausing.
        // Older browsers fall back to animation frames while playing and timeupdate on seek.
        if (typeof video.requestVideoFrameCallback === "function") {
          const onFrame = (_, metadata) => {
            updateLayout(metadata.mediaTime);
            video.requestVideoFrameCallback(onFrame);
          };
          video.requestVideoFrameCallback(onFrame);
        } else {
          let frameId = 0;
          const tick = () => {
            updateFromTime();
            frameId = video.paused || video.ended ? 0 : requestAnimationFrame(tick);
          };
          video.addEventListener("play", () => {
            if (!frameId) tick();
          });
          const stop = () => {
            if (frameId) cancelAnimationFrame(frameId);
            frameId = 0;
            updateFromTime();
          };
          video.addEventListener("pause", stop);
          video.addEventListener("ended", stop);
          if (!video.paused && !video.ended) tick();
        }
      })();
    </script>`, "ubs");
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
