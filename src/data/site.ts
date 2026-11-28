// ─────────────────────────────────────────────────────────────
//  ALL SITE CONTENT LIVES HERE.
//  Add a project / hackathon / job = add an object to an array.
//  No need to touch the components.
// ─────────────────────────────────────────────────────────────

export type Status = "live" | "building" | "planned";
export type Category = "web" | "hardware" | "infra";

export type Project = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  status: Status;
  category: Category;
  stack: string[];
  live?: string;
  repo?: string;
  highlight?: string; // one punchy stat/result
};

export type Hackathon = {
  name: string;
  event: string;
  date: string;
  team?: string;
  project: string;
  role: string;
  description: string;
  stack: string[];
  link?: string;
  awards?: string[]; // prizes won — counted in the "Hackathons won" stat
};

export type Role = {
  title: string;
  org: string;
  dates: string;
  blurb: string;
};

export const profile = {
  name: "Maximus Bhuiyan",
  short: "MAXIMUS",
  role: "Engineer · Builder · Founder",
  location: "Queens, NYC",
  intro:
    "Applied Physics student on Columbia's 3-2 Computer Engineering track. I've shipped apps a youth program runs on, won two prizes at NASA Space Apps, and co-founded a PC repair business. Give me a problem and I'll build the fix, from the code to the circuit board.",
  github: "https://github.com/beyondmemax",
  // TODO: fill these in — they only show up once set
  email: "",
  linkedin: "",
  resume: "", // e.g. "/resume.pdf" after dropping the file in /public
};

export const projects: Project[] = [
  {
    slug: "bcny-board",
    title: "BCNY Board",
    tagline: "A leaderboard that made teens show up for homework.",
    description:
      "A PWA for the Teens program at The Boys' Club of New York. Students earn points and compete on a live leaderboard each cycle. Privacy-first sign-up: usernames only, no emails collected.",
    status: "live",
    category: "web",
    stack: ["PWA", "Firebase", "JavaScript"],
    live: "https://bcny-teen-leaderboard.web.app/",
    repo: "https://github.com/beyondmemax/BCNY-Teen-Leaderboard",
    highlight: "Homework attendance up vs. last year",
  },
  {
    slug: "bcny-leaderboards",
    title: "BCNY LeaderBoards",
    tagline: "Gamified classroom platform.",
    description:
      "Leaderboards, point systems, prize voting, and role-based light/dark modes for tutors and students at BCNY.",
    status: "live",
    category: "web",
    stack: ["Firebase", "JavaScript", "Auth"],
    live: "https://bcny-leaderboards.web.app/",
  },
  {
    slug: "fotc-ny",
    title: "FOTC NY",
    tagline: "Mentorship tracking for Friends of the Children NY.",
    description:
      "A progressive web app that helps a youth mentorship nonprofit track mentoring work.",
    status: "live",
    category: "web",
    stack: ["PWA", "Firebase"],
    live: "https://fotc-ny.web.app/",
    repo: "https://github.com/beyondmemax/fotc-ny",
  },
  {
    slug: "fragmnt-site",
    title: "Fragmnt NYC",
    tagline: "The site for my PC build & repair business.",
    description:
      "Built from scratch in HTML, CSS and vanilla JS: booking animation system, scroll-split About page, floating-cloud reviews, Formspree forms.",
    status: "live",
    category: "web",
    stack: ["HTML", "CSS", "Vanilla JS", "Vercel"],
    live: "https://fragmntnyc.vercel.app/",
  },
  {
    slug: "sparc-site",
    title: "SPARC Website",
    tagline: "Robotics club page on the QC Physics site.",
    description:
      "Designed and shipped the page for SPARC, the robotics club I founded, inside the Physics Department's CMS.",
    status: "live",
    category: "web",
    stack: ["HTML", "CSS", "CMS"],
    live: "https://physics.qc.cuny.edu/current/robotics-club",
  },
  {
    slug: "block-buddy",
    title: "Block Buddy",
    tagline: "A cube robot that lives on my desk and talks back.",
    description:
      "Orange Pi Zero 2W voice assistant with an OLED face, a mouth that moves when it talks, an IMU so it gets dizzy when you pick it up, Govee light control, and Google Calendar updates.",
    status: "building",
    category: "hardware",
    stack: ["Orange Pi", "Python", "Claude API", "Groq STT", "OLED", "MPU6050"],
    highlight: "Chat + lights working, wiring in progress",
  },
  {
    slug: "aquarium-pi",
    title: "Aquarium Control",
    tagline: "Keeping rare Zimbabwean fish alive with a Pi.",
    description:
      "SPARC board project with the Physics Dept: environmental control for a research aquarium run by grad students, on a Raspberry Pi Compute Module 4.",
    status: "building",
    category: "hardware",
    stack: ["Raspberry Pi CM4", "Sensors", "Python"],
  },
  {
    slug: "battop",
    title: "battop",
    tagline: "An old HP laptop turned home server.",
    description:
      "Upgraded RAM + NVMe, wiped Windows for Ubuntu Server, added 1TB storage. Runs Jellyfin and a Paper Minecraft server in Docker, managed with Portainer + CasaOS, reachable anywhere over Tailscale.",
    status: "live",
    category: "infra",
    stack: ["Ubuntu Server", "Docker", "Portainer", "Tailscale", "Jellyfin"],
  },
];

export const hackathons: Hackathon[] = [
  {
    name: "NASA Space Apps Challenge",
    event: "Space Apps NYC",
    date: "Nov 2026",
    team: "EMERGENCY EXIT",
    project: "Cropaganda",
    role: "SMS integration",
    description:
      "A web app that sends farmers crop updates using NASA Earth data. I built the Twilio texting so farmers get alerts without needing the app.",
    stack: ["NASA Data", "Twilio", "Vercel"],
    link: "https://cropaganda.garden",
    awards: ["Best Use of Twilio in IoT Devices", "Best Domain Name · GoDaddy"],
  },
];

export const experience: Role[] = [
  {
    title: "Co-Founder & Chief Technician",
    org: "Fragmnt NYC",
    dates: "Mar 2026 — now",
    blurb: "Custom PC builds, diagnostics and repair in Queens.",
  },
  {
    title: "Founder & President",
    org: "SPARC · Queens College Physics",
    dates: "2026 — now",
    blurb:
      "Started a robotics club that teaches circuits, microcontrollers and SBCs to any QC student.",
  },
  {
    title: "Tutor",
    org: "The Boys' Club of New York",
    dates: "Sep 2025 — now",
    blurb: "Teens & Explorers program. Built the leaderboard apps they use.",
  },
  {
    title: "IT Technician",
    org: "Jace Solution",
    dates: "Jun 2025 — now",
    blurb: "Workstation deployments and office moves for enterprise clients in Manhattan.",
  },
  {
    title: "Manager",
    org: "Bobby-Tariq Tutoring Center",
    dates: "Sep 2023 — Dec 2024",
    blurb: "Ran day-to-day operations of a tutoring center.",
  },
  {
    title: "Participant",
    org: "Fordham GenCyber",
    dates: "2023",
    blurb: "Cybersecurity summer program.",
  },
  {
    title: "ACE Mentorship Intern",
    org: "NYC Dept. of Design & Construction",
    dates: "Nov 2022 — May 2023",
    blurb: "Architecture, construction and engineering mentorship.",
  },
];

export const education = [
  { school: "Queens College, CUNY", detail: "B.A. Applied Physics", date: "May 2027" },
  { school: "Columbia University", detail: "B.S. Computer Engineering (3-2)", date: "May 2029" },
];
