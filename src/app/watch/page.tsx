import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import SermonMiniWindow from "@/components/SermonMiniWindow";
import VideoLightbox from "@/components/VideoLightbox";
import { photos } from "@/lib/photos";
import { church } from "@/lib/site";
import streamDates from "@/data/stream-dates.json";
import { fbVideos } from "@/lib/facebook";
import { fbPlayable, fbWhen, featuredStream, isService, type Playable } from "@/lib/streams";
import { allStreams, fmtStart, fmtStreamDate, streamDetail } from "@/lib/youtube";

export const metadata: Metadata = {
  title: "Watch",
  description: `${church.name} streams every service live on Facebook: Sunday School, both Sunday services and Wednesday Bible study.`,
};

const PER_PAGE = 12;

export default async function Watch({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  const fb = await fbVideos();
  const [stream, streams] = await Promise.all([featuredStream(fb), allStreams()]);
  // Streams that lasted under three minutes are false starts; the full service follows them.
  const known = (id: string) => (streamDates as Record<string, { minutes: number | null }>)[id]?.minutes ?? null;
  // Facebook first (newest), then the YouTube years.
  type Tile = { key: string; video: Playable; title: string; when: string; yt?: string };
  const archive: Tile[] = [
    ...(fb ?? [])
      .filter((v) => isService(v) && v.href !== stream.video.href)
      .map((v) => ({ key: v.id, video: fbPlayable(v), title: v.title, when: fbWhen(v) })),
    ...streams
      .filter((v) => v.id !== stream.video.id && !(known(v.id) !== null && (known(v.id) as number) < 3))
      .map((v) => ({ key: v.id, video: { id: v.id }, title: v.title, when: v.when.replace(/^Streamed /, ""), yt: v.id })),
  ];
  const pages = Math.max(1, Math.ceil(archive.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(pageParam) || 1));
  const rest = archive.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  // The real day and time each YouTube one started, for this page only.
  const details = new Map((await Promise.all(rest.flatMap((v) => (v.yt ? [streamDetail(v.yt)] : [])))).map((d) => [d.id, d]));
  const when = (v: Tile) => (v.yt ? fmtStreamDate(details.get(v.yt) ?? null) : "") || v.when;
  const pageLink = (n: number) => (n === 1 ? "/watch#services" : `/watch?page=${n}#services`);
  return (
    <>
      <PageHead
        eyebrow="Watch"
        title={
          <>
            Every service, <span className="script text-gold-light">live.</span>
          </>
        }
        lede="Sunday School at ten, the morning service at eleven, the afternoon service at one, Bible study Wednesday at seven. All of it goes out live on the church’s Facebook page, and stays there afterward."
        photo="pastorPreaching"
        position="center 35%"
      />
      <section className="bg-paper">
        <div className="wrap grid gap-12 py-16 md:grid-cols-[1.2fr_0.8fr] md:py-24">
          <div data-reveal>
            <VideoLightbox {...stream.video} title={stream.title} caption={stream.live ? "Streaming now" : `Latest · ${stream.when}`} live={stream.live} />
            {stream.upcoming && (
              <p className="mt-3 text-sm text-muted">
                Next stream <span className="time font-bold text-ink">{fmtStart(stream.upcoming)}</span>.
              </p>
            )}
          </div>
          <div data-reveal="1">
            <p className="eyebrow text-gold-deep">On Facebook</p>
            <h2 className="display mt-3 text-4xl">Bethel Baptist Church, Hernando</h2>
            <p className="mt-4 text-ink/80">
              Every service streams live on the church’s Facebook page, so the newest video is the last one that happened. Follow the page
              and Facebook will tell you when the next one starts. Services from before December 2026 are on the YouTube channel.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <a href={church.facebook} className="btn btn-gold" rel="noopener">
                Open the Facebook page
              </a>
              <a href={church.youtube} className="text-sm font-bold text-gold-deep underline underline-offset-4" rel="noopener">
                YouTube channel
              </a>
            </div>
            <div className="mt-10 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-ink/5">
              <p className="eyebrow text-gold-deep">When we go live</p>
              <ul className="mt-3 space-y-2">
                {[
                  ["Sunday", "10:00 AM", "Sunday School"],
                  ["Sunday", "11:00 AM", "Morning Service"],
                  ["Sunday", "1:00 PM", "Afternoon Service"],
                  ["Wednesday", "7:00 PM", "Midweek Bible Study"],
                ].map(([d, t, n]) => (
                  <li key={n} className="flex items-baseline justify-between gap-3">
                    <span>
                      <span className="font-semibold">{n}</span> <span className="text-sm text-muted">{d}</span>
                    </span>
                    <span className="time font-bold">{t}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-muted">Wednesday Bible study is also on Google Meet. Ask the pastor for the link.</p>
            </div>
          </div>
        </div>
      </section>
      <SermonMiniWindow />
      <section id="services" className="bg-white scroll-mt-20">
        <div className="wrap py-16 md:py-24">
          <div className="flex flex-wrap items-end justify-between gap-4" data-reveal>
            <div>
              <p className="eyebrow text-gold-deep">Past services</p>
              <h2 className="display mt-3 text-4xl sm:text-5xl">Every service, kept.</h2>
            </div>
            <p className="text-muted">
              Page <span className="time font-bold text-ink">{page}</span> of <span className="time font-bold text-ink">{pages}</span> ·{" "}
              {archive.length} services
            </p>
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" data-reveal="1">
            {rest.map((v) => (
              <li key={v.key}>
                <VideoLightbox {...v.video} title={`${v.title} · ${when(v)}`} caption={when(v)} className="shadow-md" />
              </li>
            ))}
          </ul>
          {pages > 1 && (
            <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="Pages of services">
              {page > 1 && (
                <Link href={pageLink(page - 1)} className="btn btn-ghost btn-ghost-ink px-4 py-2 text-sm">
                  Newer
                </Link>
              )}
              {Array.from({ length: pages }, (_, k) => k + 1)
                .filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 2)
                .reduce<(number | "…")[]>((acc, n) => {
                  const prev = acc[acc.length - 1];
                  if (typeof prev === "number" && n - prev > 1) acc.push("…");
                  acc.push(n);
                  return acc;
                }, [])
                .map((n, k) =>
                  n === "…" ? (
                    <span key={`gap${k}`} className="px-1 text-muted">
                      …
                    </span>
                  ) : (
                    <Link
                      key={n}
                      href={pageLink(n)}
                      aria-current={n === page ? "page" : undefined}
                      className={`time inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-bold ${
                        n === page ? "bg-brown text-white" : "bg-paper-deep text-ink hover:bg-gold-pale"
                      }`}
                    >
                      {n}
                    </Link>
                  ),
                )}
              {page < pages && (
                <Link href={pageLink(page + 1)} className="btn btn-ghost btn-ghost-ink px-4 py-2 text-sm">
                  Older
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>
      <section className="bg-brown text-white">
        <div className="wrap grid gap-8 py-16 md:grid-cols-[1fr_1fr] md:items-center md:py-20">
          <figure className="overflow-hidden rounded-2xl shadow-xl" data-reveal>
            <Image src={photos.congregation.src} alt={photos.congregation.alt} width={photos.congregation.w} height={photos.congregation.h} sizes="(min-width: 768px) 50vw, 100vw" className="w-full" />
          </figure>
          <div data-reveal="1">
            <p className="eyebrow text-gold-light">Better in person</p>
            <h2 className="display mt-3 text-4xl sm:text-5xl">The stream doesn’t serve lunch.</h2>
            <p className="mt-4 text-white/80">
              Watch a few and you’ll know what to expect. Then come. There is a seat, a handshake and a plate waiting.
            </p>
            <Link href="/visit" className="btn btn-gold mt-6">
              Plan a visit
            </Link>
          </div>
        </div>
      </section>
      <section className="bg-white">
        <div className="wrap py-16 md:py-24">
          <div className="max-w-3xl" data-reveal>
            <p className="eyebrow text-gold-deep">Daily devotional</p>
            <h2 className="display mt-3 text-4xl sm:text-5xl">Pause. Read. Pray. Follow.</h2>
            <p className="mt-5 text-lg text-ink/80">
              Take a moment in God’s Word and carry its truth into the week ahead.
            </p>
          </div>
          <article className="mt-10 rounded-2xl bg-paper p-6 shadow-sm ring-1 ring-ink/5 md:p-8" data-reveal>
            <p className="eyebrow text-gold-deep">Today’s devotional</p>
            <h3 className="display mt-3 text-3xl">A Word for the Week</h3>
            <p className="mt-4 font-bold text-gold-deep">Psalm 119:105 · KJV</p>
            <blockquote className="display-soft mt-2 border-l-4 border-gold pl-4 text-2xl italic text-ink">
              “Thy word is a lamp unto my feet, and a light unto my path.”
            </blockquote>
            <p className="mt-5 leading-relaxed text-ink/85">
              God’s Word gives direction for the next step, even when we cannot see the whole road ahead. We do not have to solve every question today. We can trust the Lord enough to obey the light He has already given us.
            </p>
            <h4 className="eyebrow mt-6 text-gold-deep">Put it into practice</h4>
            <p className="mt-2 text-ink/85">
              Read Psalm 119:105–112. Ask the Lord to show you one clear step of obedience, then take it this week.
            </p>
            <h4 className="eyebrow mt-6 text-gold-deep">Prayer</h4>
            <p className="mt-2 text-ink/85">
              Lord, help me follow the light of Thy Word today. Give me wisdom for the next step and a willing heart to obey. Amen.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
