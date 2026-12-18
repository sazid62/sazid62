// Everything written on the profile lives here. Edit this file and push; the
// Action redraws the panels. Numbers (contributions, streaks) come from GitHub
// on every build, so nothing below needs updating by hand.

export const profile = {
  login: "sazid62",
  name: "Easar Mostafa Sajid",
  role: "Software Engineer at AppifyLab",
  since: 2021, // the year the GitHub account was made

  // The second half is drawn muted.
  headline: ["Full-stack,", "from schema to screen."],
  intro:
    "Software engineer at AppifyLab since 2025. I build EzyCourse 2.0, an AI-native platform for online schools, across its Go API, PostgreSQL and TanStack Start dashboard.",
  // [icon, label, value]
  facts: [
    ["briefcase", "Currently", "Software Engineer at AppifyLab"],
    ["layers", "Building", "EzyCourse 2.0"],
    ["pin", "Based in", "Bangladesh"],
  ],

  // Header pills, each its own linked image. The first is filled. `share` is
  // its part of the header row's width.
  links: [
    { key: "site", label: "ezycourse.com", href: "https://ezycourse.com", icon: "globe", share: 0.21 },
    { key: "work", label: "AppifyLab", href: "https://appifylab.com", icon: "briefcase", share: 0.15 },
    { key: "app", label: "Clearspace", href: "https://github.com/sazid62/clearspace", icon: "download", share: 0.15 },
  ],
  // Extra links in the footer line.
  moreLinks: [["GitHub", "https://github.com/sazid62"]],

  // About me: [icon, title, text], a grid of cards.
  about: [
    ["bell", "Notifications", "The bell, push and email for every module, with live badge counts and toasts that arrive the moment something happens."],
    ["radio", "Real-time presence", "Who is online and who is typing on any page, plus live counts for admins, sent to many channels in one call."],
    ["users", "Contacts at scale", "All contacts with tags, bulk actions and live updates, with bounded counts and per-row checks so big schools stay fast."],
    ["film", "Media libraries", "File, link and episode libraries with drip schedules, checkout links and approval-only access."],
    ["chat", "Community and chat", "Posts, comments and replies that stay correct when content is deleted or hidden, or a membership limit changes."],
    ["building", "B2B organizations", "Seats, invitations, surveys, assignments and progress for companies that train their own teams."],
    ["sparkle", "AI assistant", "An in-product AI chat with prompt history, Tab to continue a paused answer, and replies in the school's language."],
    ["globe", "Website builder", "School websites on Cloudflare Workers, with staging builds, publishing, analytics and search-engine controls."],
  ],

  // Newest first. **bold** runs are drawn bold.
  experience: [
    {
      org: "AppifyLab",
      mark: "AL",
      role: "Software Engineer",
      dates: "2025 – Present",
      points: [
        "**EzyCourse 2.0** (Go, TanStack Start, PostgreSQL): notifications, contacts, media libraries, community, B2B organizations and the AI assistant",
        "**Real time**: live bell badges, who is online and who is typing, over the company's WebSocket service",
        "**Website builder**: school sites on Cloudflare Workers, with staging, publishing and analytics",
        "**2,300+ commits** across AppifyLab products since mid-2025",
      ],
    },
  ],

  // Featured work. tags: [label, tone], tone is accent, live or neutral.
  projects: [
    {
      name: "EzyCourse 2.0",
      tags: [["Live", "live"], ["AppifyLab", "accent"]],
      text: "The AI-native platform for online schools: courses, communities, memberships, checkout and email in one place. I work across the API and the dashboard.",
      stack: ["Go", "TanStack Start", "React", "PostgreSQL", "Redis"],
    },
    {
      name: "Clearspace",
      tags: [["Side project", "neutral"]],
      text: "A native macOS disk cleaner and app uninstaller. It finds caches, large files and everything an app leaves behind, and removes nothing until you choose.",
      stack: ["Swift", "macOS 14+", "Apple silicon and Intel"],
    },
  ],
  // Linked under Featured work (each panel is one image, so links go below it).
  productLinks: [["EzyCourse", "https://ezycourse.com"], ["Clearspace", "https://github.com/sazid62/clearspace"]],

  // Open source: public repos only; the build stops on a private one.
  // Language and its colour come from GitHub.
  openSource: [
    { repo: "BuddyScript-Full-Stack", name: "BuddyScript", text: "A full-stack social app: React and Vite on the front, Node.js and AdonisJS on the back." },
    { repo: "Video-Tracker-Team", name: "Video Tracker", text: "A React video component on VidStack that tracks how people watch: plays, seeks, pauses and drop-off." },
  ],

  // [name, logo]: a Simple Icons slug, or icon:<name> for a line icon where no
  // brand logo exists. Blurbs go into the alt text only.
  stack: [
    { title: "Languages", blurb: "What I think and build in", items: [["Go", "go"], ["TypeScript", "typescript"], ["JavaScript", "javascript"], ["SQL", "icon:database"], ["Swift", "swift"], ["C++", "cplusplus"]] },
    { title: "Frontend", blurb: "Dashboards and product screens", items: [["React", "react"], ["TanStack Start", "tanstack"], ["TanStack Query", "reactquery"], ["Next.js", "nextdotjs"], ["Vite", "vite"], ["Tailwind CSS", "tailwindcss"], ["shadcn/ui", "shadcnui"], ["Astro", "astro"]] },
    { title: "Backend", blurb: "APIs, real time and jobs", items: [["Node.js", "nodedotjs"], ["NestJS", "nestjs"], ["AdonisJS", "adonisjs"], ["Hono", "hono"], ["Express", "express"], ["OpenAPI", "openapiinitiative"], ["WebSockets", "icon:radio"]] },
    { title: "Databases", blurb: "Relational, document and cache", items: [["PostgreSQL", "postgresql"], ["Redis", "redis"], ["MongoDB", "mongodb"], ["DynamoDB", "icon:database"]] },
    { title: "Cloud & DevOps", blurb: "Shipping and running it", items: [["AWS", "icon:cloud"], ["Cloudflare Workers", "cloudflareworkers"], ["Docker", "docker"], ["GitHub Actions", "githubactions"], ["Vercel", "vercel"]] },
    { title: "Developer Tools", blurb: "The everyday workflow", items: [["Git", "git"], ["Turborepo", "turborepo"], ["pnpm", "pnpm"], ["Vitest", "vitest"], ["Postman", "postman"], ["Claude Code", "claude"], ["MCP", "modelcontextprotocol"]] },
  ],
};
