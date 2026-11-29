import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import ProjectDetail from "@/components/detail/ProjectDetail";
import { details, getDetail } from "@/data/details";
import { profile } from "@/data/site";

type Props = { params: Promise<{ slug: string }> };

// every project page is built ahead of time, so it loads instantly
export function generateStaticParams() {
  return details.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = getDetail(slug);
  if (!d) return {};
  return {
    title: `${d.title} — ${profile.name}`,
    description: d.plain,
    openGraph: { title: `${d.title} — ${profile.name}`, description: d.plain, images: d.shots[0] ? [d.shots[0].src] : undefined },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const d = getDetail(slug);
  if (!d) notFound();
  return (
    <>
      <Nav />
      <ProjectDetail d={d} />
      <footer className="pb-10">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-6 text-sm text-ink/40">
          <span>© 2026 {profile.name}</span>
          <span>Built with Next.js, React &amp; Three.js</span>
        </div>
      </footer>
    </>
  );
}
