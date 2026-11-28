import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Stats from "@/components/Stats";
import Projects from "@/components/Projects";
import Showcase from "@/components/Showcase";
import Hackathons from "@/components/Hackathons";
import Experience from "@/components/Experience";
import Contact from "@/components/Contact";
import { profile } from "@/data/site";

export default function Home() {
  return (
    <>
      <Nav />
      <main className="overflow-x-clip">
        <Hero />
        <Stats />
        <Projects />
        <Showcase />
        <Hackathons />
        <Experience />
        <Contact />
      </main>
      <footer className="pb-10">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-6 text-sm text-ink/40">
          <span>© 2026 {profile.name}</span>
          <span>Built with Next.js, React &amp; Three.js</span>
        </div>
      </footer>
    </>
  );
}
