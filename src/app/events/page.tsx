import type { Metadata } from "next";
import SermonMiniWindow from "@/components/SermonMiniWindow";
import EventsTabs from "@/components/EventsTabs";
import Image from "next/image";
import PageHead from "@/components/PageHead";
import { addDays, calendarBetween, fmtDay, fmtTime, nowInChurch, relativeDay } from "@/lib/calendar";
import { photos } from "@/lib/photos";
import { church, monthly, services } from "@/lib/site";

export const metadata: Metadata = {
  title: "Events",
  description: `What is coming up at ${church.name}: services, the Sunday lunch rotation, outreach Saturdays, youth nights, Harvest Fest and more, straight from the church calendar.`,
};


export default async function Events() {
  const now = nowInChurch();
  const list = await calendarBetween(now.date, addDays(now.date, 120));
  const future = list.filter((e) => {
    if (e.date !== now.date || !e.time24) return true;
    const [h, m] = e.time24.split(":").map(Number);
    return h * 60 + m >= now.minutes - 90;
  });
  // Show only the next upcoming lunch/potluck, rather than every recurring one.
  const lunchEntries = future.filter((e) => /\b(lunch|potluck)\b/i.test(e.title));
  const nextLunch = lunchEntries[0];
  const upcoming = future.filter((e) => !/\b(lunch|potluck)\b/i.test(e.title) || e === nextLunch);
  const specials = upcoming.filter((e) => !e.standing);
  // Group the next 14 days by day for the agenda.
  const agendaEnd = addDays(now.date, 14);
  const agenda = new Map<string, typeof upcoming>();
  for (const e of upcoming) {
    if (e.date > agendaEnd) break;
    if (!agenda.has(e.date)) agenda.set(e.date, []);
    agenda.get(e.date)!.push(e);
  }

  return (
    <>
      <PageHead
        eyebrow="Events"
        title={
          <>
            What’s going on <span className="script text-gold-light">at Bethel.</span>
          </>
        }
        lede="This page reads the church’s own calendar, so what you see here is what is actually happening."
        photo={false}
        position="center 40%"
      />


      {/* SPECIALS */}
      <section className="bg-paper">
        <div className="wrap py-16 md:py-24">
          <p className="eyebrow text-gold-deep" data-reveal>
            Coming up
          </p>
          <h2 className="display mt-3 text-4xl sm:text-5xl" data-reveal="1">
            Mark the calendar.
          </h2>
          <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-reveal="2">
            {specials.length ? (
              specials.map((e) => (
                <li key={`${e.date}${e.title}`} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-ink/5">
                  <p className="time text-sm font-extrabold uppercase tracking-widest text-gold-deep">
                    {fmtDay(e.date, { weekday: "short", month: "short", day: "numeric" })}
                    {e.time24 && (
                      <>
                        {" "}
                        · {fmtTime(e.time24)}
                        {e.endTime24 && <>–{fmtTime(e.endTime24)}</>}
                      </>
                    )}
                  </p>
                  <p className="display-soft mt-1.5 text-2xl">{e.title}</p>
                  {e.description && <p className="mt-2 whitespace-pre-line text-ink/75">{e.description}</p>}
                  {e.location && <p className="mt-2 text-sm text-muted">{e.location.replace(/, USA$/, "")}</p>}
                </li>
              ))
            ) : (
              <li className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-ink/5 md:col-span-2 lg:col-span-3">
                <p className="display-soft text-2xl">Nothing special on the calendar just now.</p>
                <p className="mt-2 text-ink/75">The regular services are on every Sunday and Wednesday. Check back, or follow the church on Facebook.</p>
              </li>
            )}
          </ul>
        </div>
      </section>

      <SermonMiniWindow />

      {/* AGENDA — next two weeks */}
      <section className="bg-white">
        <div className="wrap grid gap-12 py-16 md:grid-cols-[1fr_1fr] md:py-24">
          <div data-reveal>
            <p className="eyebrow text-gold-deep">The next two weeks</p>
            <h2 className="display mt-3 text-4xl">Day by day.</h2>
            <div className="mt-8 space-y-6">
              {[...agenda.entries()].map(([date, items]) => (
                <div key={date} className="grid grid-cols-[6.5rem_1fr] gap-4 border-t border-ink/10 pt-4">
                  <p className="time pt-0.5 text-sm font-extrabold uppercase tracking-wider text-gold-deep">{relativeDay(date)}</p>
                  <ul className="space-y-1.5">
                    {items.map((e) => (
                      <li key={`${e.time24}${e.title}`} className="flex items-baseline gap-3">
                        <span className="time w-20 shrink-0 text-sm text-muted">{e.time24 ? fmtTime(e.time24) : "All day"}</span>
                        <span className={e.standing ? "" : "font-bold"}>{e.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div data-reveal="1">
            <p className="eyebrow text-gold-deep">Every week</p>
            <ul className="mt-4 divide-y divide-ink/10 rounded-2xl bg-paper-deep px-5">
              {services.filter((s) => s.id !== "lunch").map((s) => (
                <li key={s.id} className="flex items-baseline justify-between gap-4 py-3">
                  <span>
                    <span className="font-semibold">{s.name}</span>
                    <span className="ml-2 text-sm text-muted">{s.rule}</span>
                  </span>
                  <span className="time font-bold">{fmtTime(s.time24)}</span>
                </li>
              ))}
            </ul>
            <p className="eyebrow mt-10 text-gold-deep">Every month</p>
            <ul className="mt-4 space-y-4">
              {monthly.map((m) => (
                <li key={m.title} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
                  <p className="display-soft text-xl">{m.title}</p>
                  <p className="time text-sm font-bold text-gold-deep">{m.when}</p>
                  <p className="mt-1 text-sm text-ink/75">
                    {m.where}. {m.note}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FEATURED CAMPFIRE SERVICE — shown on the Events page outside the gallery tab */}
      <section className="bg-paper">
        <div className="wrap py-10 md:py-14">
          <figure className="mx-auto w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-ink/10" data-reveal>
            <Image src={photos.campfire.src} alt={photos.campfire.alt} width={photos.campfire.w} height={photos.campfire.h} sizes="(min-width: 1024px) 1024px, 100vw" className="aspect-[16/9] w-full object-cover" />
            <figcaption className="px-4 py-3 text-sm text-muted">Campfire services, every Wednesday in March. Hot dogs, s’mores, singing by the fire and a Bible study.</figcaption>
          </figure>
        </div>
      </section>

      <EventsTabs>
      {/* THE CALENDAR ITSELF */}
      <section id="calendar" className="scroll-mt-20 bg-paper-deep">
        <div className="wrap py-16 md:py-24">
          <div className="grid gap-8 md:grid-cols-[1fr_1fr] md:items-end">
            <div data-reveal>
              <p className="eyebrow text-gold-deep">The whole calendar</p>
              <h2 className="display mt-3 text-4xl">Month by month.</h2>
            </div>
            <p className="text-ink/75" data-reveal="1">
              The same calendar the church keeps. Add it to your own phone with the plus sign in the corner and you will never miss a
              potluck.
            </p>
          </div>
          <div className="mt-8 overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-ink/10" data-reveal="2">
            <iframe title="Bethel Baptist Church calendar" src={church.calendarEmbed} className="h-[34rem] w-full" loading="lazy" />
          </div>
        </div>
      </section>

      {/* PHOTO GALLERY — grouped by ministry and arranged in a clear story order */}
      <section id="gallery" className="scroll-mt-20 bg-paper">
        <div className="wrap py-16 md:py-24">
          <p className="eyebrow text-gold-deep" data-reveal>Life at Bethel</p>
          <h2 className="display mt-3 text-4xl sm:text-5xl" data-reveal="1">
            Photo <span className="script text-gold">gallery.</span>
          </h2>
          <p className="mt-4 max-w-2xl text-ink/75" data-reveal="2">
            Browse Bethel’s 2026 memories by ministry and project. Building projects are shown in before-and-after order, followed by the rest of church life.
          </p>
          <p className="eyebrow mt-8 text-gold-deep">2026</p>

          <div className="mt-12">
            <p className="eyebrow text-gold-deep">Building projects · 2026</p>
            <h3 className="display mt-2 text-3xl">Before &amp; after.</h3>
            <p className="mt-2 max-w-2xl text-sm text-ink/70">Each project is arranged from its earlier condition to its finished result.</p>
            <div className="mt-7 grid gap-6 md:grid-cols-2">
              {[
                { title: "Sanctuary renovation — 2026", before: "sanctuaryBefore", after: "sanctuary", extra: "floorBefore", extraLabel: "Platform work in progress · 2026", secondAfter: "sanctuaryMural", secondAfterLabel: "Finished sanctuary with painted back wall · 2026", note: "The sanctuary before renovation, the finished sanctuary with its painted back wall, and a photo of the platform work in progress." },
                { title: "New entrance ramp — 2026", before: "rampBefore", after: "rampAfter", extra: "stepsAfter", extraLabel: "Completed side steps · 2026", note: "The old ramp, the new ramp, and the completed side steps." },
                { title: "Church sign — 2026", before: "signBefore", after: "signAfter", note: "The former roadside sign and its replacement." },
              ].map((pair) => {
                const before = photos[pair.before as keyof typeof photos];
                const after = photos[pair.after as keyof typeof photos];
                const extra = "extra" in pair ? photos[pair.extra as keyof typeof photos] : null;
                return (
                  <article key={pair.title} className="overflow-hidden rounded-2xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
                    <h4 className="display-soft text-xl">{pair.title}</h4>
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <figure>
                        <Image src={before.src} alt={before.alt} width={before.w} height={before.h} className="aspect-[4/3] w-full rounded-xl object-cover" />
                        <figcaption className="mt-2 text-xs font-bold uppercase tracking-wider text-muted">Before</figcaption>
                      </figure>
                      <figure>
                        <Image src={after.src} alt={after.alt} width={after.w} height={after.h} className="aspect-[4/3] w-full rounded-xl object-cover" />
                        <figcaption className="mt-2 text-xs font-bold uppercase tracking-wider text-muted">After</figcaption>
                      </figure>
                    </div>
                    <p className="mt-3 text-sm text-ink/70">{pair.note}</p>
                    {extra && <figure className="mt-4 max-w-sm"><Image src={extra.src} alt={extra.alt} width={extra.w} height={extra.h} className="aspect-[4/3] w-full rounded-xl object-cover" /><figcaption className="mt-2 text-xs text-muted">{"extraLabel" in pair ? pair.extraLabel : "Additional view"}</figcaption></figure>}
                    {"secondAfter" in pair && pair.secondAfter && (() => { const finished = photos[pair.secondAfter as keyof typeof photos]; return <figure className="mt-4 max-w-sm"><Image src={finished.src} alt={finished.alt} width={finished.w} height={finished.h} className="aspect-[4/3] w-full rounded-xl object-cover" /><figcaption className="mt-2 text-xs font-bold uppercase tracking-wider text-muted">{"secondAfterLabel" in pair ? pair.secondAfterLabel : "After"}</figcaption></figure>; })()}
                  </article>
                );
              })}
            </div>
            <div className="mt-7">
              <h4 className="display-soft text-xl">Other repairs and improvements — 2026</h4>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {["renovationWall", "muralPainting", "roof", "bathroomReno", "churchFront", "churchSunset", "steepleSunset", "welcomeWall"].map((key) => {
                  const photo = photos[key as keyof typeof photos];
                  return <figure key={key} className="overflow-hidden rounded-xl bg-white shadow-sm"><Image src={photo.src} alt={photo.alt} width={photo.w} height={photo.h} className="aspect-square w-full object-cover" /></figure>;
                })}
              </div>
            </div>
          </div>

          {[
            { title: "Sunday Worship & Church Family — 2026", note: "Church services, preaching, prayer and fellowship with our church family.", keys: ["pastorFamily", "pastorFamilyCurrent", "pastorAndWife", "guestPreacher", "pulpitBible", "openBible", "pastorPreaching", "pastorPulpitChild", "pastorWifeSinging", "piano", "congregation", "childrenPraying", "churchFamily"] },
            { title: "Ordination Service — 2025", note: "A special service of prayer and recognition.", keys: ["ordination"] },
            { title: "Sunday Lunch & Fellowship — 2026", note: "Our weekly meals, fellowship tables and time together.", keys: ["tablesSet", "lunchTableClose", "lunchLadiesBlue", "lunchLadies", "lunchHall", "dadBabyPew", "girlCup"] },
            { title: "Sunday School — 2026", note: "Bible learning and time together in the classroom.", keys: ["sundaySchoolKids"] },
            { title: "Youth Rally & Activities — 2026", note: "Youth meetings, games and activities at Bethel.", keys: ["youthRally", "youthBagGame", "kidsBuckets", "airHockey", "lawnGames"] },
            { title: "Youth Camp & Conference — 2026", note: "Memories from camp and youth conference.", keys: ["campPastorBoys", "campField", "youthConference"] },
            { title: "Water Day — 2026", note: "A day of outdoor games and summer fun.", keys: ["waterDayWall", "waterDayRun", "boyWaterGun", "yardWork"] },
            { title: "Vacation Bible School — Ambassador Air — 2026", note: "VBS decorations, setup, stage activities and children.", keys: ["depotTable", "vbsPilot", "vbsFlagsWide", "vbsSanctuary", "vbsStage", "vbsKids"] },
            { title: "Outreach & Community Ministry — 2026", note: "Sharing the Gospel, serving neighbors and ministry outreach.", keys: ["doorToDoor1", "doorToDoor2", "vanCrew", "van", "boysInVan"] },
            { title: "Harvest Fest — 2026", note: "Western-themed family fun, crafts, games and hayrides.", keys: ["harvestFestFamily", "harvestFestCowboys", "harvestFestHayride", "harvestFestSheriffKid", "harvestFestMomBaby", "harvestFestCrafts", "harvestFestTargetToss", "harvestFestSackRace"] },
          ].map((group) => (
            <div key={group.title} className="mt-12 rounded-3xl border border-gold-deep/15 bg-white/70 p-5 shadow-sm sm:mt-14 sm:p-7">
              <p className="eyebrow text-gold-deep">2026 event collection</p>
              <h3 className="display mt-2 text-3xl sm:text-4xl">{group.title}</h3>
              <p className="mt-2 text-sm text-ink/70">{group.note}</p>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {group.keys.map((key) => {
                  const photo = photos[key as keyof typeof photos];
                  return <figure key={key} className="group overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-ink/5"><Image src={photo.src} alt={photo.alt} width={photo.w} height={photo.h} sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw" className="aspect-square w-full object-cover transition duration-500 group-hover:scale-[1.04]" />{key === "ordination" && <figcaption className="px-3 py-2 text-xs font-semibold text-muted">2025</figcaption>}</figure>;
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
      </EventsTabs>
    </>
  );
}