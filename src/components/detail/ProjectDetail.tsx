import Link from "next/link";
import type { Detail } from "@/data/details";
import { details } from "@/data/details";
import { projects } from "@/data/site";
import Reveal from "../Reveal";
import { ShotFigure } from "./Frames";

function SectionTitle({ eyebrow, children }: { eyebrow: string; children: React.ReactNode }) {
  return (
    <>
      <p className="eyebrow mb-4"><span className="eyebrow-dot" />{eyebrow}</p>
      <h2 className="headline text-[clamp(1.9rem,4.5vw,3rem)]">{children}</h2>
    </>
  );
}

export default function ProjectDetail({ d }: { d: Detail }) {
  const p = projects.find((x) => x.slug === d.slug);
  const status = d.slug === "cropaganda" ? "Shipped at a hackathon" : p?.status === "live" ? "Live" : "In progress";
  const stack = p?.stack ?? ["NASA data", "Twilio", "ESP32", "Vercel"];
  const i = details.findIndex((x) => x.slug === d.slug);
  const next = details[(i + 1) % details.length];

  // the first screenshot is the big hero; phones sit beside it when there's one
  const browserShots = d.shots.filter((s) => s.frame === "browser");
  const hero = browserShots[0];
  const heroPhone = hero ? d.shots.find((s) => s.frame === "phone") : undefined;
  const rest = d.shots.filter((s) => s !== hero && s !== heroPhone);
  const heroBoard = !d.shots.length && d.boards?.[0];

  return (
    <main className="overflow-x-clip">
      {/* ── header ── */}
      <section className="glow-bg relative pb-12 pt-28 sm:pt-36">
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block">
          <div className="blob left-[-8%] top-[-10%] h-[480px] w-[480px] bg-[#8b5cf6]/25" />
          <div className="blob blob-2 right-[-6%] top-[0%] h-[440px] w-[440px] bg-[#5ec8ff]/30" />
        </div>
        <div className="relative mx-auto max-w-5xl px-5 sm:px-6">
          <Link href="/#work" className="rise flex w-fit items-center gap-2 text-sm text-ink/55 transition-colors hover:text-ink">
            <span aria-hidden>←</span> All projects
          </Link>
          <p className="rise eyebrow mt-8 !flex" style={{ animationDelay: "0.05s" }}>{d.kicker}</p>
          <h1 className="headline rise mt-4 text-[clamp(2.6rem,8vw,5.5rem)]" style={{ animationDelay: "0.1s" }}>
            {d.title}
          </h1>
          <p className="rise mt-6 max-w-3xl text-lg leading-[1.75] text-ink/70 sm:text-xl" style={{ animationDelay: "0.18s" }}>
            {d.plain}
          </p>

          {d.awards && (
            <ul className="rise mt-6 flex flex-wrap gap-2" style={{ animationDelay: "0.22s" }}>
              {d.awards.map((a) => (
                <li key={a} className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3b5bfd] to-[#8b5cf6] px-3.5 py-1.5 text-sm font-semibold text-white shadow-md shadow-[#3b5bfd]/25">
                  <span aria-hidden>🏆</span> {a}
                </li>
              ))}
            </ul>
          )}

          {/* quick facts */}
          <dl className="rise mt-10 grid gap-px overflow-hidden rounded-2xl border border-ink/10 bg-ink/10 sm:grid-cols-3" style={{ animationDelay: "0.26s" }}>
            {[
              ["My role", d.role],
              ["When", d.when],
              ["Status", status],
            ].map(([k, v]) => (
              <div key={k} className="bg-white/85 px-5 py-4">
                <dt className="font-mono text-[0.66rem] uppercase tracking-[0.18em] text-ink/45">{k}</dt>
                <dd className="mt-1 font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          {d.team && <p className="rise mt-4 text-sm text-ink/55" style={{ animationDelay: "0.3s" }}>{d.team}</p>}

          <div className="rise mt-8 flex flex-wrap items-center gap-3" style={{ animationDelay: "0.32s" }}>
            {d.live && <a href={d.live} target="_blank" rel="noreferrer" className="btn-primary">Visit it live <span aria-hidden>↗</span></a>}
            {d.repo && <a href={d.repo} target="_blank" rel="noreferrer" className="btn-ghost">See the code</a>}
            <ul className="flex flex-wrap gap-1.5 sm:ml-2">
              {stack.map((s) => <li key={s} className="chip">{s}</li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* ── hero media ── */}
      {(hero || heroBoard) && (
        <section className="relative pb-6">
          <div className="mx-auto max-w-5xl px-5 sm:px-6">
            {hero && (
              <Reveal className={`grid items-end gap-8 ${heroPhone ? "md:grid-cols-[1fr_230px]" : ""}`}>
                <ShotFigure shot={hero} eager />
                {heroPhone && <div className="mx-auto w-full max-w-[250px] md:max-w-none"><ShotFigure shot={heroPhone} /></div>}
              </Reveal>
            )}
            {heroBoard && (
              <Reveal className="relative flex flex-col items-center rounded-[28px] border border-white bg-white/60 px-6 py-12">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/boards/${heroBoard.kind}.webp`} alt={heroBoard.label} className="sway w-full max-w-[460px]" />
                <p className="mt-6 text-sm text-ink/55">{heroBoard.label}: {heroBoard.role}. Build photos coming soon.</p>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* ── problem + how ── */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-5 sm:px-6">
          <div className="grid gap-10 md:grid-cols-[1fr_1.4fr] md:gap-16">
            <Reveal>
              <SectionTitle eyebrow="The problem">Why it <span className="grad-text">exists.</span></SectionTitle>
            </Reveal>
            <Reveal dir="right">
              <p className="text-lg leading-[1.8] text-ink/70">{d.problem}</p>
            </Reveal>
          </div>

          <Reveal className="mt-20">
            <SectionTitle eyebrow="How it works">Step by <span className="grad-text">step.</span></SectionTitle>
          </Reveal>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2">
            {d.how.map((s, n) => (
              <Reveal as="li" key={s.title} delay={(n % 2) as 0 | 1} className="card p-6">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#3b5bfd] to-[#8b5cf6] font-mono text-sm font-bold text-white">{n + 1}</span>
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="mt-1.5 leading-relaxed text-ink/60">{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ── gallery ── */}
      {rest.length > 0 && (
        <section className="py-12 sm:py-20">
          <div className="mx-auto max-w-5xl px-5 sm:px-6">
            <Reveal><SectionTitle eyebrow="A closer look">Screens & <span className="grad-text">photos.</span></SectionTitle></Reveal>
            <div className={`mt-10 grid gap-10 ${rest.every((s) => s.frame === "photo") ? "sm:grid-cols-2" : "md:grid-cols-2"}`}>
              {rest.map((s, n) => (
                <Reveal key={s.src} delay={(n % 2) as 0 | 1}>
                  <ShotFigure shot={s} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── what I did ── */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto grid max-w-5xl gap-10 px-5 sm:px-6 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <Reveal><SectionTitle eyebrow="My part">What I <span className="grad-text">built.</span></SectionTitle></Reveal>
          <ul className="space-y-4">
            {d.built.map((b, n) => (
              <Reveal as="li" key={n} delay={(n % 3) as 0 | 1 | 2} className="flex gap-4">
                <span aria-hidden className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#3b5bfd]/10 text-xs text-blue">✓</span>
                <span className="leading-relaxed text-ink/75">{b}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ── story ── */}
      {d.story && (
        <section className="px-4 py-6">
          <Reveal dir="scale" className="glow-dark relative mx-auto max-w-5xl overflow-hidden rounded-[28px] bg-ink px-6 py-12 text-white sm:px-12 sm:py-16">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-white/50">Behind the scenes</p>
            <h2 className="headline mt-4 text-3xl sm:text-4xl">{d.story.title}</h2>
            <p className="mt-5 max-w-3xl text-lg leading-[1.8] text-white/75">{d.story.text}</p>
          </Reveal>
        </section>
      )}

      {/* ── boards & parts ── */}
      {((d.boards?.length && !(heroBoard && d.boards.length === 1)) || d.parts?.length) && (
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-5xl px-5 sm:px-6">
            <Reveal><SectionTitle eyebrow="Hardware">Boards & <span className="grad-text">parts.</span></SectionTitle></Reveal>
            {d.boards && !(heroBoard && d.boards.length === 1) && (
              <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {d.boards.map((b, n) => (
                  <Reveal key={b.kind + n} delay={(n % 3) as 0 | 1 | 2} className="card flex flex-col items-center p-6 text-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/boards/${b.kind}.webp`} alt={b.label} loading="lazy" className="h-40 w-auto object-contain" />
                    <h3 className="mt-5 font-semibold">{b.label}</h3>
                    <p className="text-sm text-ink/55">{b.role}</p>
                  </Reveal>
                ))}
              </div>
            )}
            {d.parts && (
              <Reveal className="card mt-5 p-6 sm:p-8">
                <p className="eyebrow mb-5">Also inside</p>
                <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                  {d.parts.map((pt) => (
                    <li key={pt.name} className="flex items-baseline justify-between gap-4 border-b border-ink/[0.07] pb-3">
                      <span className="font-medium">{pt.name}</span>
                      <span className="text-right text-sm text-ink/55">{pt.plain}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* ── results / next ── */}
      {(d.results || d.next) && (
        <section className="py-12 sm:py-16">
          <div className={`mx-auto grid max-w-5xl gap-5 px-5 sm:px-6 ${d.results && d.next ? "md:grid-cols-2" : ""}`}>
            {d.results && (
              <Reveal className="card p-7">
                <p className="eyebrow mb-4"><span className="eyebrow-dot" />Results</p>
                <ul className="space-y-3">
                  {d.results.map((r) => <li key={r} className="text-lg font-medium leading-snug">{r}</li>)}
                </ul>
              </Reveal>
            )}
            {d.next && (
              <Reveal delay={1} className="card p-7">
                <p className="eyebrow mb-4"><span className="eyebrow-dot" />What&apos;s next</p>
                <ul className="space-y-3">
                  {d.next.map((r) => <li key={r} className="leading-snug text-ink/75">→ {r}</li>)}
                </ul>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* ── glossary ── */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-5 sm:px-6">
          <Reveal>
            <SectionTitle eyebrow="No tech background needed">Tech words, <span className="grad-text">explained.</span></SectionTitle>
          </Reveal>
          <dl className="mt-10 grid gap-4 sm:grid-cols-2">
            {d.terms.map((t, n) => (
              <Reveal key={t.term} delay={(n % 2) as 0 | 1} className="card p-6">
                <dt className="font-semibold text-blue">{t.term}</dt>
                <dd className="mt-1.5 leading-relaxed text-ink/65">{t.plain}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {/* ── next project ── */}
      <section className="px-4 pb-16 pt-6">
        <Reveal dir="scale">
          <Link href={`/projects/${next.slug}`} className="card group mx-auto flex max-w-5xl flex-col gap-2 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div>
              <p className="eyebrow">Next project</p>
              <p className="headline mt-3 text-3xl sm:text-4xl">{next.title}</p>
              <p className="mt-2 text-ink/55">{next.kicker}</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-2 font-medium text-blue sm:mt-0">
              Read the story <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
            </span>
          </Link>
        </Reveal>
      </section>
    </main>
  );
}
