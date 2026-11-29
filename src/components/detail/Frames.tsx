import type { Shot } from "@/data/details";

/** Desktop screenshot inside a minimal browser window. */
export function BrowserFrame({ shot, eager = false }: { shot: Shot; eager?: boolean }) {
  return (
    <a href={shot.src} target="_blank" rel="noreferrer" className="group block overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_30px_60px_-30px_rgb(15_18_34_/_0.35)] transition-transform duration-500 hover:-translate-y-1">
      <div className="flex items-center gap-3 border-b border-ink/[0.07] bg-[#f6f7fb] px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </span>
        {shot.url && (
          <span className="mx-auto max-w-[75%] truncate rounded-md bg-white px-3 py-0.5 font-mono text-[0.68rem] text-ink/45">{shot.url}</span>
        )}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={shot.src} alt={shot.alt} width={800} height={500} loading={eager ? "eager" : "lazy"} decoding="async" className="block h-auto w-full" />
    </a>
  );
}

/** Phone screenshot inside a simple phone body. */
export function PhoneFrame({ shot }: { shot: Shot }) {
  return (
    <a href={shot.src} target="_blank" rel="noreferrer" className="mx-auto block w-full max-w-[250px] rounded-[2.2rem] bg-ink p-2 shadow-[0_30px_60px_-30px_rgb(15_18_34_/_0.5)] transition-transform duration-500 hover:-translate-y-1">
      <div className="relative overflow-hidden rounded-[1.75rem] bg-white">
        <span aria-hidden className="absolute left-1/2 top-2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-ink" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={shot.src} alt={shot.alt} width={390} height={844} loading="lazy" decoding="async" className="block h-auto w-full" />
      </div>
    </a>
  );
}

/** A real photo with rounded corners. */
export function PhotoFrame({ shot }: { shot: Shot }) {
  return (
    <a href={shot.src} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-2xl shadow-[0_30px_60px_-30px_rgb(15_18_34_/_0.4)] transition-transform duration-500 hover:-translate-y-1">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={shot.src} alt={shot.alt} loading="lazy" decoding="async" className="block aspect-[4/5] h-auto w-full object-cover" />
    </a>
  );
}

export function ShotFigure({ shot, eager }: { shot: Shot; eager?: boolean }) {
  return (
    <figure className="flex h-full flex-col">
      {shot.frame === "browser" ? <BrowserFrame shot={shot} eager={eager} /> : shot.frame === "phone" ? <PhoneFrame shot={shot} /> : <PhotoFrame shot={shot} />}
      <figcaption className="mt-4 text-center text-sm leading-relaxed text-ink/55">{shot.caption}</figcaption>
    </figure>
  );
}
