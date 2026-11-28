# Maximus Bhuiyan — Portfolio

My personal site: projects I've shipped, things I'm building right now, hackathons, and experience.

Built with **Next.js**, **React**, **TypeScript**, **Tailwind CSS** and **Three.js** (React Three Fiber). Deployed on **Vercel**.

The 3D dev boards (Pico, ESP32, Raspberry Pi, ATmega, Orange Pi Zero) are modeled in code in `src/components/three/specs.ts`, so there are no model files to download.

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Updating content

Everything on the site comes from one file: [`src/data/site.ts`](src/data/site.ts).

- New project → add an object to `projects`
- New hackathon → add an object to `hackathons`
- New job → add an object to `experience`
- Email / LinkedIn / résumé links → fill in `profile` (they only show once set)

Push to `main` and Vercel redeploys automatically.

## Structure

```
src/
  app/          layout, page, global styles
  components/   Nav, Hero, Stats, Projects (filterable), Showcase (pinned
                3D turntable), Hackathons, Experience, Contact, Reveal
  components/three/
                Board3D (renders a board from a spec), specs (board recipes),
                HeroScene, ShowcaseScene, Studio (lighting)
  data/site.ts  all the content
```
