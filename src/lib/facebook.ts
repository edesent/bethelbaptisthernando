import { church } from "./site";

/**
 * The church's Facebook page, where the services have streamed since late
 * November 2026 (the YouTube channel stopped then).
 *
 * Two ways in:
 *  1. With `FB_PAGE_TOKEN` set (a Page access token for Bethel's page), the
 *     Graph API lists every video on the page and says which one is live, so
 *     the site can play them right here.
 *  2. Without it, Facebook's public page widget still shows the newest posts,
 *     with no video ids, so the best we can do is show the latest stream's
 *     picture and date and send people to the page to watch it.
 * Either way, anything that fails returns null and the site uses YouTube.
 */

const GRAPH = "https://graph.facebook.com/v24.0";
const PAGE_ID = "100064539198964";
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

export type FbVideo = {
  id: string;
  title: string;
  /** ISO start time. */
  started: string;
  minutes: number | null;
  poster: string;
  /** Absolute link to the video on Facebook. */
  href: string;
  live: boolean;
};

/** Facebook's own embeddable player for one video (live ones too). */
export function fbEmbed(href: string) {
  return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(href)}&show_text=false&autoplay=true&width=1280&height=720`;
}

const iso = (t: string) => t.replace(/([+-]\d{2})(\d{2})$/, "$1:$2");
const abs = (p: string) => (p.startsWith("http") ? p : `https://www.facebook.com${p}`);

type GraphVideo = {
  id: string;
  title?: string;
  description?: string;
  created_time?: string;
  length?: number;
  permalink_url?: string;
  picture?: string;
  live_status?: string;
  thumbnails?: { data?: { uri: string; is_preferred?: boolean; width?: number }[] };
};

function toVideo(v: GraphVideo, live = false): FbVideo | null {
  if (!v.permalink_url || !v.created_time) return null;
  const thumbs = v.thumbnails?.data ?? [];
  const poster = thumbs.find((t) => t.is_preferred)?.uri ?? [...thumbs].sort((a, b) => (b.width ?? 0) - (a.width ?? 0))[0]?.uri ?? v.picture ?? "";
  const title = (v.title || v.description || "").split("\n")[0].trim();
  return {
    id: v.id,
    title: title && title !== church.name ? title : "Bethel Baptist Church",
    started: iso(v.created_time),
    minutes: typeof v.length === "number" ? Math.round(v.length / 60) : null,
    poster,
    href: abs(v.permalink_url),
    live: live || v.live_status === "LIVE",
  };
}

/**
 * Every video on the page, newest first, with the live one (if any) marked.
 * Null when there is no token or Facebook refuses it.
 */
export async function fbVideos(maxPages = 6): Promise<FbVideo[] | null> {
  const token = process.env.FB_PAGE_TOKEN;
  if (!token) return null;
  const fields = "id,title,description,created_time,length,permalink_url,picture,live_status,thumbnails{uri,is_preferred,width}";
  try {
    const out: FbVideo[] = [];
    let url: string | null = `${GRAPH}/me/videos?fields=${encodeURIComponent(fields)}&limit=50&access_token=${token}`;
    for (let page = 0; url && page < maxPages; page++) {
      const res: Response = await fetch(url, { next: { revalidate: 600 } });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error?.message ?? String(res.status));
      for (const v of body.data ?? []) {
        const fv = toVideo(v);
        if (fv) out.push(fv);
      }
      url = body.paging?.next ?? null;
    }
    // A broadcast that is on the air right now, in case the video list hasn't caught up.
    try {
      const lf = "id,creation_time,title,description,permalink_url,video{id,title,description,created_time,length,permalink_url,picture,thumbnails{uri,is_preferred,width}}";
      const r = await fetch(`${GRAPH}/me/live_videos?broadcast_status=${encodeURIComponent('["LIVE"]')}&fields=${encodeURIComponent(lf)}&access_token=${token}`, {
        next: { revalidate: 120 },
      });
      const lb = await r.json();
      for (const l of r.ok ? (lb.data ?? []) : []) {
        const v = toVideo({ ...l.video, created_time: l.video?.created_time ?? l.creation_time, permalink_url: l.video?.permalink_url ?? l.permalink_url }, true);
        if (!v) continue;
        const i = out.findIndex((o) => o.id === v.id);
        if (i >= 0) out[i] = { ...out[i], live: true };
        else out.unshift(v);
      }
    } catch {
      /* the video list alone is fine */
    }
    out.sort((a, b) => Number(b.live) - Number(a.live) || Date.parse(b.started) - Date.parse(a.started));
    return out;
  } catch (e) {
    console.error("Facebook videos:", e instanceof Error ? e.message : e);
    return null;
  }
}

export type FbPost = { started: string; minutes: number | null; poster: string };

/**
 * The newest service-length video post, read from Facebook's public page
 * widget (no token needed). It has no link to the video itself.
 */
export async function fbLatestPost(): Promise<FbPost | null> {
  try {
    const href = encodeURIComponent(`https://www.facebook.com/${PAGE_ID}`);
    const res = await fetch(`https://www.facebook.com/plugins/page.php?href=${href}&tabs=timeline&width=500&height=1500&small_header=true&hide_cover=true`, {
      headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9" },
      next: { revalidate: 600 },
    });
    if (!res.ok) throw new Error(String(res.status));
    const html = await res.text();
    const start = html.indexOf('"timelinePosts":[');
    if (start < 0) return null;
    // Cut out the array by matching brackets (strings in it can hold brackets too).
    let i = start + '"timelinePosts":'.length;
    let depth = 0;
    let inStr = false;
    const from = i;
    for (; i < html.length; i++) {
      const c = html[i];
      if (inStr) {
        if (c === "\\") i++;
        else if (c === '"') inStr = false;
      } else if (c === '"') inStr = true;
      else if (c === "[" || c === "{") depth++;
      else if (c === "]" || c === "}") {
        depth--;
        if (depth === 0) break;
      }
    }
    const posts = JSON.parse(html.slice(from, i + 1)) as { createdTime: number; attachmentType: string; photoURL: string | null; videoDurationMs: number | null }[];
    const v = posts
      .filter((p) => p.attachmentType === "video" && (p.videoDurationMs ?? 0) >= 3 * 60 * 1000 && p.photoURL)
      .sort((a, b) => b.createdTime - a.createdTime)[0];
    if (!v) return null;
    return { started: new Date(v.createdTime * 1000).toISOString(), minutes: Math.round((v.videoDurationMs ?? 0) / 60000), poster: v.photoURL as string };
  } catch {
    return null;
  }
}
