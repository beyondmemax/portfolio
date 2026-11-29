// ─────────────────────────────────────────────────────────────
//  IN-DEPTH PROJECT PAGES  (/projects/<slug>)
//  Written for someone with no tech background.
//  Add photos to /public/shots and list them under `shots`.
// ─────────────────────────────────────────────────────────────
import type { BoardKey } from "@/components/three/specs";

export type Shot = {
  src: string;
  alt: string;
  caption: string;
  /** browser = desktop screenshot, phone = phone screenshot, photo = real photo */
  frame: "browser" | "phone" | "photo";
  url?: string; // shown in the fake address bar
};

export type Step = { title: string; text: string };
export type Term = { term: string; plain: string };
export type Part = { name: string; plain: string };

export type Detail = {
  slug: string;
  title: string;
  kicker: string; // small label above the title
  role: string;
  when: string;
  team?: string;
  /** the one-paragraph explanation anyone can follow */
  plain: string;
  problem: string;
  how: Step[];
  built: string[];
  results?: string[];
  next?: string[];
  story?: { title: string; text: string };
  terms: Term[];
  boards?: { kind: BoardKey; label: string; role: string }[];
  parts?: Part[];
  shots: Shot[];
  awards?: string[];
  live?: string;
  repo?: string;
};

export const details: Detail[] = [
  /* ───────────────────────── BCNY Board ───────────────────────── */
  {
    slug: "bcny-board",
    title: "BCNY Board",
    kicker: "Web app · The Boys' Club of New York",
    role: "Solo designer & developer",
    when: "2026",
    plain:
      "BCNY Board is an app for the teens I tutor at The Boys' Club of New York. Teens earn points for showing up and getting their homework done, and a live leaderboard shows where everyone stands. At the end of each season, the top three pick a prize. It turns homework into a friendly competition.",
    problem:
      "After a full day of school, getting teenagers to come in and sit down with homework is hard. Reminders and rules only go so far. I wanted to give them something they would actually want to check, and a reason to come back the next day.",
    how: [
      { title: "Teens sign up in seconds", text: "Just a username and password. No email, no phone number. I deliberately collect as little information as possible because the users are kids." },
      { title: "Tutors have their own side", text: "Teachers and tutors log in separately to run the board and post announcements for the group." },
      { title: "Points become a live ranking", text: "Everyone can open the app on their phone and see the leaderboard update, so there's always someone to catch up to." },
      { title: "Seasons end with real prizes", text: "Each season the top three choose their own reward: up to $50 for 1st and 2nd place, and up to $25 for 3rd." },
    ],
    built: [
      "Designed and built the entire app myself, from the first sketch to the version teens use today.",
      "Made it installable on a phone like a normal app, without going through an app store.",
      "Built separate logins for students and teachers, with privacy-first sign-up for the teens.",
      "Chose an announcements tab instead of push notifications so the app runs on a free plan, which matters for a nonprofit program.",
      "Published it online and kept the code public on my GitHub.",
    ],
    results: [
      "Homework attendance among my teens went up compared to the year before.",
    ],
    terms: [
      { term: "Web app / PWA", plain: "A website that behaves like an app. You can add it to your home screen and it opens full-screen, no app store needed." },
      { term: "Firebase", plain: "A Google service that stores the app's data (accounts, points) and puts the app on the internet." },
      { term: "Leaderboard", plain: "A ranked list, like a scoreboard in a video game, showing who has the most points." },
      { term: "GitHub", plain: "A website where programmers store and share their code. Mine is public, so anyone can see how it's built." },
    ],
    shots: [
      { src: "/shots/bcny-login.webp", alt: "BCNY Board sign-in screen on a computer", caption: "The welcome screen: \"Climb the board.\" Students and teachers pick their side, then log in.", frame: "browser", url: "bcny-teen-leaderboard.web.app" },
      { src: "/shots/bcny-login-m.webp", alt: "BCNY Board on a phone", caption: "On a phone, where teens actually use it.", frame: "phone" },
    ],
    live: "https://bcny-teen-leaderboard.web.app/",
    repo: "https://github.com/beyondmemax/BCNY-Teen-Leaderboard",
  },

  /* ───────────────────────── FOTC NY ───────────────────────── */
  {
    slug: "fotc-ny",
    title: "FOTC NY",
    kicker: "Web app · Friends of the Children New York",
    role: "Solo designer & developer",
    when: "2026",
    plain:
      "Friends of the Children pairs young people with long-term professional mentors. I built an app that keeps everyone in a child's circle on the same page: the mentor, the young person (called an \"achiever\"), their parent or guardian, and the mentor's supervisor. Each person gets their own view of what's going on.",
    problem:
      "Mentoring involves a lot of moving parts: sessions, outings, goals for the season, check-ins with family and supervisors. When that lives in scattered texts and paperwork, things slip through the cracks and nobody has the full picture.",
    how: [
      { title: "Four roles, four views", text: "Mentors, achievers, parents/guardians and supervisors each sign in and see the tools that matter to them." },
      { title: "Logging every session", text: "Mentors record each meetup, including where it happened, who else joined, and group outings." },
      { title: "Goals for the season", text: "Each achiever has goals across different areas of their life, with progress tracked over the season." },
      { title: "Progress at a glance", text: "Progress reports pull everything together with simple progress rings, so you can see how things are going in seconds." },
      { title: "Staying in touch", text: "A built-in chat with photo sharing and likes, plus announcements from supervisors to their whole team." },
    ],
    built: [
      "Built the entire app on my own, about 3,800+ lines of code.",
      "Designed a chat system that feels like a modern messaging app: press and hold for options, double-tap to like, swipe down to close photos.",
      "Built session logging, season goals and progress reports that pull real data from the database.",
      "Tracked down tricky bugs, like dates shifting because of time zones, photos failing to upload from iPhones, and images too big for the database (I made the app shrink them automatically).",
    ],
    terms: [
      { term: "React", plain: "A popular tool for building interactive websites, made by Meta. It's what Instagram and Facebook's websites are built with." },
      { term: "Database", plain: "Where an app keeps its information (accounts, sessions, messages) so it's still there tomorrow." },
      { term: "Roles", plain: "Different types of users who see different things. A parent shouldn't see the same screen a supervisor does." },
      { term: "Bug", plain: "A mistake in the code that makes something behave wrong. Fixing them is a big part of the job." },
    ],
    shots: [
      { src: "/shots/fotc-landing.webp", alt: "FOTC NY welcome screen", caption: "\"Mentorship, reimagined.\" The welcome screen, with the four roles listed below.", frame: "browser", url: "fotc-ny.web.app" },
      { src: "/shots/fotc-landing-m.webp", alt: "FOTC NY on a phone", caption: "The same screen on a phone.", frame: "phone" },
    ],
    live: "https://fotc-ny.web.app/",
    repo: "https://github.com/beyondmemax/fotc-ny",
  },

  /* ───────────────────────── Fragmnt NYC ───────────────────────── */
  {
    slug: "fragmnt-site",
    title: "Fragmnt NYC",
    kicker: "Website · My PC building & repair business",
    role: "Co-founder · built the site from scratch",
    when: "2026 – now",
    plain:
      "Fragmnt is the PC building and repair business I co-founded in Queens. We build custom computers, figure out why broken ones are acting up, fix them and clean them. I designed and built our website from scratch so people can see what we do, what it costs, real before-and-after photos, and book us online.",
    problem:
      "A small business lives or dies on trust. People need to see real work, clear prices and an easy way to reach you, without it feeling like a sketchy repair shop. A template website would have looked like everyone else's.",
    how: [
      { title: "See what we do and what it costs", text: "Six services with clear price ranges, no hidden fees and no markup on parts." },
      { title: "See real work", text: "A showcase of client builds with before-and-after photos. No stock images." },
      { title: "Read real reviews", text: "Reviews are checked before they're posted, shown in a floating \"cloud\" layout." },
      { title: "Book in a few taps", text: "Pick a service, send the request, and we confirm within 24 hours." },
    ],
    built: [
      "Designed and wrote every page by hand. No templates, no website builders.",
      "Built custom animations, like the booking flow and an About page that splits apart as you scroll.",
      "Hooked up the booking and contact forms so requests land straight in our inbox.",
      "Set it up so every update I save goes live on the internet automatically.",
    ],
    story: {
      title: "A real repair, explained",
      text: "One client's PC kept crashing, but only in Valorant and Fortnite. We opened it up and found three problems stacked together: the graphics card's fans had died, so it was overheating under load; the power supply wasn't feeding the motherboard enough power; and the front-panel and audio cables had come loose. Fixing all three is what stopped the crashes. That kind of detective work is the core of the business.",
    },
    terms: [
      { term: "HTML, CSS & JavaScript", plain: "The three languages every website is made of: HTML is the content, CSS is the look, JavaScript makes things move and respond." },
      { term: "From scratch", plain: "Written line by line by me, instead of dragging blocks around in a tool like Wix or Squarespace." },
      { term: "Vercel", plain: "The service that puts the site on the internet and updates it every time I save a change." },
      { term: "PC build", plain: "Picking the individual parts of a computer and assembling them into a working machine." },
    ],
    shots: [
      { src: "/shots/fragmnt-home.webp", alt: "Fragmnt home page", caption: "Home: \"Built different. Repaired right.\"", frame: "browser", url: "fragmntnyc.vercel.app" },
      { src: "/shots/fragmnt-home-m.webp", alt: "Fragmnt home page on a phone", caption: "The same page on a phone.", frame: "phone" },
      { src: "/shots/fragmnt-services.webp", alt: "Services and pricing page", caption: "Services & pricing: what we do and what it costs.", frame: "browser", url: "fragmntnyc.vercel.app/services" },
      { src: "/shots/fragmnt-before-after.webp", alt: "Showcase page with before and after", caption: "Showcase: real client rebuilds, documented before and after.", frame: "browser", url: "fragmntnyc.vercel.app/showcase" },
      { src: "/shots/fragmnt-reviews.webp", alt: "Reviews page", caption: "Reviews: every one is checked before it's published.", frame: "browser", url: "fragmntnyc.vercel.app/reviews" },
      { src: "/shots/fragmnt-book.webp", alt: "Booking page", caption: "Booking: pick a service and we confirm within 24 hours.", frame: "browser", url: "fragmntnyc.vercel.app/book" },
    ],
    live: "https://fragmntnyc.vercel.app/",
  },

  /* ───────────────────────── SPARC site ───────────────────────── */
  {
    slug: "sparc-site",
    title: "SPARC",
    kicker: "Club + website · Queens College Physics",
    role: "Founder & president · built the website",
    when: "2026 – now",
    plain:
      "SPARC (Scientific Prototyping, Automation & Robotics Club) is a hands-on robotics club I founded at Queens College, under the Physics Department. Members learn to wire circuits, program small computers and build working prototypes. No experience needed. I also designed and built the club's page on the Physics Department website.",
    problem:
      "Lots of students are curious about engineering and robotics but never get to touch real hardware unless they're already in a lab. There wasn't a place on campus where anyone, from any major, could walk in and start building.",
    how: [
      { title: "A clear path from zero to robots", text: "Six steps: simple circuits → microcontrollers → motors & sensors → single-board computers → CAD (3D design) → robotics." },
      { title: "A real lab", text: "We meet in the Science Building, room B233. The department provides the space and the parts." },
      { title: "Real projects", text: "Members work on actual research problems, like the smart aquarium controller for the fish lab." },
      { title: "A web page that does the recruiting", text: "Everything a student needs in one place: what we do, photos, projects, events, and one-tap links to join." },
    ],
    built: [
      "Founded the club and run it as president, with a board of four students and two faculty advisors.",
      "Designed the club's page and built it inside the department's existing website system.",
      "Added photo galleries of lab sessions and events, the six-step learning path, and live project updates.",
      "Organized events like Movie Night and Game Night with the QC Society of Physics Students.",
    ],
    terms: [
      { term: "Microcontroller", plain: "A tiny, cheap computer on a chip that does one job, like reading a sensor or blinking a light." },
      { term: "Single-board computer", plain: "A full computer on one small board, like a Raspberry Pi. It can run real programs." },
      { term: "CMS", plain: "\"Content management system\": the behind-the-scenes tool a big website uses so different people can edit their own pages." },
      { term: "Prototype", plain: "An early working version of an idea, built to test it before making the real thing." },
    ],
    boards: [
      { kind: "uno", label: "ATmega board", role: "Where every member starts" },
      { kind: "pico", label: "RP2040 / Pico", role: "Microcontroller projects" },
      { kind: "sbc", label: "Raspberry Pi", role: "Single-board computer projects" },
    ],
    shots: [
      { src: "/shots/sparc-hero.webp", alt: "SPARC page on the Physics Department site", caption: "The club page, live on the Queens College Physics site.", frame: "browser", url: "physics.qc.cuny.edu/current/robotics-club" },
      { src: "/shots/sparc-mission.webp", alt: "SPARC mission section", caption: "Quick stats and the mission: solid fundamentals → build with confidence → robots.", frame: "browser", url: "physics.qc.cuny.edu/current/robotics-club" },
    ],
    live: "https://physics.qc.cuny.edu/current/robotics-club",
  },

  /* ───────────────────────── Block Buddy ───────────────────────── */
  {
    slug: "block-buddy",
    title: "Block Buddy",
    kicker: "Hardware · In progress",
    role: "Solo designer & builder",
    when: "2026 – now",
    plain:
      "Block Buddy is a small cube-shaped robot that sits on my desk and has real conversations with me. It has a little screen for a face, its mouth moves when it talks, it gets \"dizzy\" if you pick it up, it can turn my room lights on and off, and it can tell me what's on my calendar.",
    problem:
      "Smart speakers answer questions, but they don't really talk with you. I wanted something with personality: if I say I'm having a rough day, it should ask what happened instead of reading me a weather report.",
    how: [
      { title: "It listens", text: "A microphone board hears me, and my speech is turned into text." },
      { title: "It thinks", text: "That text goes to an AI model, which writes a reply in Buddy's personality." },
      { title: "It talks back", text: "The reply is turned into speech and played through two small speakers, while the mouth on its screen moves." },
      { title: "It feels motion", text: "A motion sensor notices when it's picked up or shaken, and the face goes dizzy." },
      { title: "It runs my room", text: "It can switch my five smart bulbs on and off and read out my calendar." },
    ],
    built: [
      "Designed the whole concept, then scaled it down from a WALL-E-style robot on treads to a desk cube I could actually finish.",
      "Set up the tiny computer to run with no screen, controlling it remotely from my PC.",
      "Installed and connected Buddy's software: the AI, speech recognition, the smart lights and my calendar.",
      "Text chat and light control already work. Now I'm wiring up the screen, microphone and speakers.",
    ],
    next: [
      "Wire up the OLED face, then the microphone and speakers.",
      "Add more faces and expressions, with the mouth synced to speech.",
      "Design and build the cube enclosure.",
    ],
    story: {
      title: "Why it's a cube now",
      text: "The first plan was a WALL-E style robot with treads, motors and servos. It was a fun idea, but huge. I cut it down to the part I actually cared about, the conversation and the personality, and put it in a stationary cube. Knowing what to cut is half of finishing a project.",
    },
    terms: [
      { term: "Single-board computer", plain: "A full computer on a board smaller than a credit card. This one is Buddy's brain." },
      { term: "OLED screen", plain: "A small, sharp, high-contrast display. On Buddy it's the face." },
      { term: "Motion sensor (gyroscope)", plain: "The same kind of chip your phone uses to know when you rotate it." },
      { term: "AI model / API", plain: "Buddy sends what I said over the internet to an AI service and gets a reply back. An API is the doorway programs use to talk to each other." },
      { term: "Headless", plain: "A computer running with no screen or keyboard attached. I control it remotely from my PC." },
    ],
    boards: [{ kind: "zero", label: "Orange Pi Zero 2W", role: "Buddy's brain" }],
    parts: [
      { name: "ReSpeaker Lite", plain: "Microphone board that hears me clearly" },
      { name: '2.42" OLED display', plain: "The face" },
      { name: "2 × 5W speakers", plain: "The voice" },
      { name: "MPU6050", plain: "Motion sensor (the dizzy reaction)" },
      { name: "16-LED ring", plain: "Glow and status lights" },
      { name: "Touch sensors", plain: "Tap to interact" },
    ],
    shots: [],
  },

  /* ───────────────────────── Aquarium Control ───────────────────────── */
  {
    slug: "aquarium-pi",
    title: "Smart Aquarium Controller",
    kicker: "Hardware · SPARC × QC fish lab · In progress",
    role: "Building it with the SPARC board",
    when: "2026 – now",
    team: "SPARC board, with Yefim Radomyselskiy",
    plain:
      "Graduate students at Queens College study a group of rare fish from Zimbabwe. The fish need their water kept just right. Our club is building a small computer system that watches the tanks with sensors and will automatically control the lights and water flow.",
    problem:
      "Rare fish can't afford bad water days. Checking water chemistry by hand is slow and easy to miss, and lights and pumps on simple timers can't react when something actually changes in the tank.",
    how: [
      { title: "Sensors watch the water", text: "Probes measure the water's condition, starting with pH (how acidic or basic it is)." },
      { title: "A small chip reads the sensors", text: "A Raspberry Pi Pico 2W reads the probe and reports the numbers." },
      { title: "A main computer runs the show", text: "A Raspberry Pi Compute Module 4 collects the readings and will control the lighting and water flow." },
      { title: "The rack is ready", text: "The new tank rack has a water manifold (a shared pipe with valves for each tank) and LED lighting above every shelf." },
    ],
    built: [
      "Building it with the SPARC board, alongside our advisor Yefim Radomyselskiy.",
      "Calibrated the first pH sensor on a Raspberry Pi Pico 2W, using reference liquids with a known pH.",
      "Brought up the Raspberry Pi Compute Module 4: getting the main computer installed, booting and ready for the sensors.",
    ],
    next: ["Add more water sensors.", "Automate the lighting.", "Control water flow through the manifold."],
    terms: [
      { term: "pH", plain: "A scale from 0 to 14 for how acidic or basic water is. Fish are very sensitive to it." },
      { term: "Calibrating", plain: "Testing a sensor against liquids with a known value, so its readings can be trusted." },
      { term: "Raspberry Pi Compute Module 4", plain: "A professional version of the Raspberry Pi meant to be built into products. Here it's the system's brain." },
      { term: "Manifold", plain: "One main pipe that splits into many smaller ones, so every tank can get water from a single source." },
    ],
    boards: [
      { kind: "sbc", label: "Raspberry Pi (CM4)", role: "Main controller" },
      { kind: "pico", label: "Raspberry Pi Pico 2W", role: "Reads the sensors" },
    ],
    shots: [
      { src: "/shots/aq-rack.webp", alt: "Tank rack in the fish lab", caption: "The tank rack in the fish lab.", frame: "photo" },
      { src: "/shots/aq-ph.webp", alt: "Calibrating a pH sensor on a Raspberry Pi Pico 2W", caption: "Calibrating a pH sensor on a Raspberry Pi Pico 2W.", frame: "photo" },
      { src: "/shots/aq-cm4.webp", alt: "Setting up the Raspberry Pi CM4", caption: "Bringing up the Raspberry Pi CM4.", frame: "photo" },
      { src: "/shots/aq-plumbing.webp", alt: "New rack with water manifold", caption: "The new rack with its water manifold, ready for tanks.", frame: "photo" },
    ],
  },

  /* ───────────────────────── battop ───────────────────────── */
  {
    slug: "battop",
    title: "battop",
    kicker: "Infrastructure · Home server",
    role: "Solo build",
    when: "2026",
    plain:
      "I took an old HP laptop and turned it into my own server: a computer that stays on and serves things to other devices. It streams my movie collection to any screen, runs a Minecraft server for my friends, and I can reach it securely from anywhere.",
    problem:
      "An old laptop was sitting unused, and I wanted to really understand how servers work, the machines behind every website and app, by running one myself instead of just reading about it.",
    how: [
      { title: "Upgraded the hardware", text: "More memory (16GB), a fast new main drive, plus a 1TB drive just for storage." },
      { title: "Swapped the operating system", text: "Wiped Windows and installed Linux, the kind most servers in the world run on." },
      { title: "Every service in its own box", text: "Each app runs in its own container, so one can't break another, and they're all managed from a simple web dashboard." },
      { title: "Reachable from anywhere, safely", text: "A private network lets me use it away from home without exposing it to the whole internet." },
    ],
    built: [
      "Did all the hardware upgrades and set up the drives myself.",
      "Set up a personal streaming service (like a private Netflix) for my own media.",
      "Deployed a Minecraft server for my friends that I can start and stop when it's needed.",
      "Learned containers and server management hands-on, by breaking things and fixing them.",
    ],
    terms: [
      { term: "Server", plain: "A computer whose job is to serve things (videos, games, websites) to other devices." },
      { term: "Linux (Ubuntu Server)", plain: "A free operating system, like Windows or macOS, that runs most of the internet." },
      { term: "Docker container", plain: "A sealed box for one app and everything it needs, so apps don't interfere with each other." },
      { term: "Tailscale", plain: "Creates a private, encrypted connection between my devices, so I can reach my server from anywhere." },
      { term: "Jellyfin", plain: "Free software that turns your own movies and shows into a Netflix-style library." },
    ],
    shots: [],
  },

  /* ───────────────────────── Cropaganda (hackathon) ───────────────────────── */
  {
    slug: "cropaganda",
    title: "Cropaganda",
    kicker: "Hackathon · NASA Space Apps NYC 2026",
    role: "Built the SMS texting",
    when: "Nov 14–15, 2026",
    team: "Team EMERGENCY EXIT: Deelana Sumathipala (lead), Latchman Chattergoon, Gazi Hossain and me",
    plain:
      "Cropaganda is a website for farmers that we built in one weekend at NASA's Space Apps hackathon. It combines free NASA satellite data, weather forecasts, official weather alerts, soil information and readings from small sensors in the field, all in one dashboard. It can also text farmers updates, so they don't have to open an app to know what's going on.",
    problem:
      "NASA and other agencies publish a huge amount of useful data about weather and land, but it's scattered and hard to use if you're a farmer with a field to run. Many farmers also work far from a computer, so a text message beats a dashboard.",
    how: [
      { title: "Sign in to your farm", text: "Each farmer has a secure account and their farm's location." },
      { title: "Data pulled in automatically", text: "NASA climate data, local weather, official alerts and soil information for that exact spot." },
      { title: "Sensors in the field", text: "A small ESP32 sensor station can send live temperature, humidity, soil moisture, rain and light readings." },
      { title: "Updates by text", text: "Farmers get alerts sent straight to their phone as text messages. That's the part I built." },
      { title: "An AI helper", text: "\"Fieldy\" answers questions about the farm in plain language." },
    ],
    built: [
      "Built the text-messaging system with Twilio, so farmers receive updates without opening the app.",
      "Worked with the team to ship a working, deployed product in about 48 hours.",
      "When our first idea (\"Dial-a-Planet\", a hardware data jukebox) fell through mid-event, we regrouped and built something better.",
    ],
    results: ["Won Best Use of Twilio in IoT Devices.", "Won Best Domain Name (GoDaddy)."],
    awards: ["Best Use of Twilio in IoT Devices", "Best Domain Name · GoDaddy"],
    terms: [
      { term: "Hackathon", plain: "A competition where teams build a working project from scratch in a day or two, then present it to judges." },
      { term: "Twilio", plain: "A service that lets programs send and receive text messages and calls." },
      { term: "IoT", plain: "\"Internet of Things\": everyday devices, like a field sensor, that connect to the internet." },
      { term: "ESP32", plain: "A cheap, tiny chip with Wi-Fi built in. Perfect for a sensor sitting in a field." },
      { term: "NASA POWER", plain: "A free NASA service with solar, weather and climate data for any spot on Earth." },
    ],
    boards: [{ kind: "esp32", label: "ESP32", role: "Field sensor station" }],
    shots: [
      { src: "/shots/crop-dashboard.webp", alt: "Cropaganda farm dashboard", caption: "The farm dashboard: weather, alerts and crops at a glance (demo farm).", frame: "browser", url: "cropaganda.garden/dashboard" },
      { src: "/shots/crop-sensors.webp", alt: "Live sensor data from an ESP32", caption: "Live sensor data from an ESP32 field station (sample data in demo mode).", frame: "browser", url: "cropaganda.garden/dashboard#live" },
      { src: "/shots/crop-login.webp", alt: "Cropaganda sign in", caption: "Secure sign-in, plus a demo anyone can try.", frame: "browser", url: "cropaganda.garden" },
    ],
    live: "https://cropaganda.garden",
  },
];

export const getDetail = (slug: string) => details.find((d) => d.slug === slug);
