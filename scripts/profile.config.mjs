// Everything written on the profile lives here. Edit this file, push, and the
// Action redraws the cards. Numbers (contributions, streaks, stars) come from
// GitHub on every build; nothing below needs updating by hand.

export const profile = {
  login: "sazid62",
  name: "Easar Mostafa Sajid",
  role: "Software Engineer",
  company: { name: "AppifyLab", url: "https://github.com/AppifyLab" },
  location: "Bangladesh",
  tagline:
    "I build multi-tenant SaaS: typed Go APIs, Postgres, and fast React dashboards for EzyCourse, an all-in-one platform for online schools.",
  now: ["Building EzyCourse", "Go · TypeScript · PostgreSQL"],

  // One badge per link, shown under the header. icon: a simple-icons slug, or
  // "link" / "mail" for the built-in glyphs.
  links: [
    { label: "GitHub", sub: "@sazid62", icon: "github", url: "https://github.com/sazid62" },
    { label: "AppifyLab", sub: "Where I work", icon: "link", url: "https://github.com/AppifyLab" },
    { label: "EzyCourse", sub: "What I build", icon: "link", url: "https://ezycourse.com" },
  ],

  focus: [
    {
      title: "Multi-tenant SaaS",
      body: "Schools, courses, memberships, checkout and email marketing on one platform, with every tenant's data kept apart.",
    },
    {
      title: "APIs as contracts",
      body: "Go services whose OpenAPI spec is generated from the code, so web clients and SDKs never drift from the API.",
    },
    {
      title: "Data and background work",
      body: "PostgreSQL schemas and queries, Redis caching, job queues, SQS and webhooks that are safe to retry.",
    },
    {
      title: "Product frontends",
      body: "React and TanStack Start dashboards with typed queries and forms, built to match the design system.",
    },
    {
      title: "Payments and integrations",
      body: "Checkout, webhooks out to other tools, email delivery and live meetings wired into the product.",
    },
    {
      title: "Tools on the side",
      body: "A native macOS disk cleaner in Swift, and Claude Code skills and MCP tools that speed up my own workflow.",
    },
  ],

  stack: [
    {
      group: "Languages",
      items: [
        ["Go", "go"],
        ["TypeScript", "typescript"],
        ["JavaScript", "javascript"],
        ["Swift", "swift"],
        ["C++", "cplusplus"],
        ["SQL", "postgresql"],
      ],
    },
    {
      group: "Frontend",
      items: [
        ["React", "react"],
        ["TanStack Start", "reactquery"],
        ["Next.js", "nextdotjs"],
        ["Vite", "vite"],
        ["Tailwind CSS", "tailwindcss"],
        ["shadcn/ui", "shadcnui"],
        ["Astro", "astro"],
      ],
    },
    {
      group: "Backend",
      items: [
        ["Go net/http", "go"],
        ["Node.js", "nodedotjs"],
        ["NestJS", "nestjs"],
        ["Hono", "hono"],
        ["AdonisJS", "adonisjs"],
        ["Express", "express"],
        ["OpenAPI", "openapiinitiative"],
        ["MCP", "modelcontextprotocol"],
      ],
    },
    {
      group: "Data",
      items: [
        ["PostgreSQL", "postgresql"],
        ["Redis", "redis"],
        ["DynamoDB", null],
        ["MongoDB", "mongodb"],
      ],
    },
    {
      group: "Cloud & tools",
      items: [
        ["AWS", null],
        ["Docker", "docker"],
        ["GitHub Actions", "githubactions"],
        ["Vercel", "vercel"],
        ["Turborepo", "turborepo"],
        ["pnpm", "pnpm"],
        ["Vitest", "vitest"],
        ["Postman", "postman"],
        ["Claude Code", "claude"],
      ],
    },
  ],

  // Repos shown as cards. Description, language, stars and site come from
  // GitHub; `blurb` replaces the description when the repo has none. Public
  // repos only: the build stops on a private one.
  projects: [
    { repo: "clearspace" },
    { repo: "BuddyScript-Full-Stack", blurb: "A full-stack social app: React and Vite on the front, Node.js and AdonisJS on the back." },
    { repo: "Mobile-Store-MERN-First-Project", blurb: "A MERN mobile-phone store: browse, buy and manage phones, with sign-in, product listings and orders." },
    { repo: "Video-Tracker-Team", blurb: "A React video component on VidStack that tracks how people watch: plays, seeks, pauses and drop-off." },
  ],
};
