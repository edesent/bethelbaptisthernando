import streamDates from "@/data/stream-dates.json";
import { fbEmbed, fbLatestPost, fbVideos, type FbVideo } from "./facebook";
import { church } from "./site";
import { fmtPublished, fmtStreamDate, liveStatus, recentVideos, streamDetail } from "./youtube";

/**
 * The one service to put up front, from whichever place has the newest:
 * Facebook (where Bethel streams now) or the YouTube channel (where it
 * streamed until November 2026). Live beats everything.
 */

export type Playable = { id?: string; embed?: string; poster?: string; href?: string };
export type Featured = {
  source: "facebook" | "youtube";
  video: Playable;
  title: string;
  when: string;
  live: boolean;
  /** A scheduled YouTube stream, when one is coming up. */
  upcoming?: number;
};

const ytMinutes = (id: string) => (streamDates as Record<string, { minutes: number | null }>)[id]?.minutes ?? null;

/** "Sunday · Dec 13th · 10:04 AM" for a Facebook start time. */
export const fbWhen = (v: { started: string }) => fmtStreamDate({ id: "", startedAt: v.started, minutes: null, hasTime: true });

export const fbPlayable = (v: FbVideo): Playable => ({ embed: fbEmbed(v.href), poster: v.poster, href: v.href });

/** Facebook videos long enough to be a service (short ones are false starts and clips). */
export const isService = (v: FbVideo) => v.live || v.minutes === null || v.minutes >= 3;

export async function featuredStream(fb?: FbVideo[] | null): Promise<Featured> {
  const [fbList, yLive, yVideos] = await Promise.all([fb === undefined ? fbVideos() : fb, liveStatus(), recentVideos(10)]);
  const fbServices = (fbList ?? []).filter(isService);

  const fbLive = fbServices.find((v) => v.live);
  if (fbLive) return { source: "facebook", video: fbPlayable(fbLive), title: "Bethel Baptist Church, live", when: fbWhen(fbLive), live: true };
  if (yLive.state === "live") return { source: "youtube", video: { id: yLive.id }, title: "Bethel Baptist Church, live", when: "", live: true };

  const yLatest = yVideos.find((v) => (ytMinutes(v.id) ?? 99) >= 3) ?? yVideos[0];
  const yDetail = await streamDetail(yLatest.id);
  const yAt = Date.parse(yDetail.startedAt ?? yLatest.published) || 0;
  const upcoming = yLive.state === "upcoming" ? yLive.startsAt : undefined;

  const fbLatest = fbServices[0];
  if (fbLatest && Date.parse(fbLatest.started) > yAt) {
    const when = fbWhen(fbLatest);
    return { source: "facebook", video: fbPlayable(fbLatest), title: `${fbLatest.title}, ${when}`, when, live: false, upcoming };
  }
  if (!fbList) {
    // No token: the page widget still tells us there is a newer service, just not how to play it here.
    const post = await fbLatestPost();
    if (post && Date.parse(post.started) > yAt) {
      const when = fbWhen(post);
      return { source: "facebook", video: { poster: post.poster, href: church.facebook }, title: `Bethel Baptist Church, ${when}`, when, live: false, upcoming };
    }
  }
  const when = fmtStreamDate(yDetail) || fmtPublished(yLatest.published);
  return { source: "youtube", video: { id: yLatest.id }, title: `${yLatest.title}, ${when}`, when, live: false, upcoming };
}
