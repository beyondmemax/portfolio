import { profile } from "@/data/site";
import Reveal from "./Reveal";

export default function Contact() {
  const secondary = [
    profile.linkedin && { label: "LinkedIn", href: profile.linkedin },
    { label: "GitHub", href: profile.github },
    profile.resume && { label: "Résumé", href: profile.resume },
  ].filter(Boolean) as { label: string; href: string }[];

  const primary = profile.email
    ? { label: "Email me →", href: `mailto:${profile.email}` }
    : { label: "Find me on GitHub →", href: profile.github };

  return (
    <section id="contact" className="px-4 pb-16 pt-12">
      <Reveal dir="scale" className="glow-dark relative mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-ink px-6 py-24 text-center text-white sm:py-32">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="blob left-[-10%] top-[-30%] h-[460px] w-[460px] bg-[#3b5bfd]/60" />
          <div className="blob blob-2 right-[-10%] bottom-[-40%] h-[480px] w-[480px] bg-[#8b5cf6]/50" />
          <div className="blob blob-3 left-[40%] top-[30%] h-[300px] w-[300px] bg-[#5ec8ff]/40" />
        </div>
        <div className="relative">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-white/50">Get in touch</p>
          <h2 className="headline mt-6 text-[clamp(2.6rem,7vw,5.5rem)]">
            Let&apos;s build
            <br />
            something.
          </h2>
          <p className="mx-auto mt-6 max-w-md text-white/65">
            Internships, collabs, hackathon teams, or a PC that won&apos;t POST. I&apos;m around.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <a href={primary.href} target={primary.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="inline-flex items-center rounded-full bg-white px-7 py-3.5 font-semibold text-ink transition-transform duration-300 hover:-translate-y-0.5 hover:scale-[1.02]">
              {primary.label}
            </a>
            {secondary
              .filter((l) => l.href !== primary.href)
              .map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-full border border-white/25 px-7 py-3.5 font-medium text-white/85 transition-colors hover:border-white hover:text-white">
                  {l.label}
                </a>
              ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
