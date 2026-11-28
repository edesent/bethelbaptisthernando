import Link from "next/link";
import { church, nav, services } from "@/lib/site";
import { fmtTime } from "@/lib/calendar";
import Brand from "./Brand";
import Phone from "./Phone";

export default function Footer() {
  const sunday = services.filter((s) => s.dow === 0);
  const wednesday = services.filter((s) => s.dow === 3);
  return (
    <footer className="bg-brown-deep text-white">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.3fr_1fr_1fr] md:py-20">
        <div>
          <Brand className="h-20" />
          <p className="eyebrow mt-4 text-[0.62rem] text-gold-light">An independent Baptist church · Hernando, Florida</p>
          <p className="script mt-5 text-3xl text-gold-light">A good Church in Hernando, Florida</p>
        </div>
        <div>
          <p className="eyebrow text-gold-light">Find us</p>
          <address className="mt-3 not-italic leading-relaxed text-white/85">
            {church.streetNumber} {church.street}
            <br />
            {church.city}, {church.stateCode} {church.zip}
            <br />
            <Phone className="underline decoration-gold/60 underline-offset-4" />
          </address>
          <p className="eyebrow mt-6 text-gold-light">Sundays</p>
          <ul className="mt-2 space-y-0.5 text-white/85">
            {sunday.map((s) => (
              <li key={s.id}>
                <span className="time font-bold">{fmtTime(s.time24)}</span> {s.name}
              </li>
            ))}
          </ul>
          <p className="eyebrow mt-4 text-gold-light">Wednesdays</p>
          <ul className="mt-2 space-y-0.5 text-white/85">
            {wednesday.map((s) => (
              <li key={s.id}>
                <span className="time font-bold">{fmtTime(s.time24)}</span> {s.name}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow text-gold-light">Pages</p>
          <ul className="mt-3 grid grid-cols-2 gap-y-2 text-white/85">
            {nav.map((n) => (
              <li key={n.href}>
                {n.href.startsWith("http") ? (
                  <a href={n.href} rel="noopener" className="hover:text-gold-light">
                    {n.label}
                  </a>
                ) : (
                  <Link href={n.href} className="hover:text-gold-light">
                    {n.label}
                  </Link>
                )}
              </li>
            ))}
            <li>
              <Link href="/about/beliefs" className="hover:text-gold-light">
                What we believe
              </Link>
            </li>
            <li>
              <Link href="/about/rebuild" className="hover:text-gold-light">
                The rebuild
              </Link>
            </li>
          </ul>
          <div className="mt-6 rounded-xl border border-white/15 bg-white/5 p-4">
            <p className="font-semibold text-white">Know someone looking for a church?</p>
            <p className="mt-1 text-sm text-white/75">Share Bethel’s website and invite them to visit.</p>
            <a href="https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fbethelbaptisthernando.org" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex rounded-full bg-gold px-4 py-2 text-sm font-bold text-brown-deep hover:bg-gold-light">
              Share our website
            </a>
          </div>
          <p className="mt-6 flex flex-wrap gap-4 text-white/85">
            <a href={church.facebook} className="hover:text-gold-light" rel="noopener">
              Facebook
            </a>
            <a href={church.instagram} className="hover:text-gold-light" rel="noopener">
              Instagram
            </a>
            <a href={church.youtube} className="hover:text-gold-light" rel="noopener">
              YouTube
            </a>
          </p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-wrap items-center justify-between gap-2 py-5 text-sm text-white/55">
          <span>
            © {new Date().getFullYear()} {church.name} · Since {church.founded}
          </span>
          <span>
            <a href="https://www.elijahdesent.com/churches" className="hover:text-gold-light" rel="noopener">
              Church website development
            </a>{" "}
            by Elijah Desent
          </span>
        </div>
      </div>
    </footer>
  );
}
