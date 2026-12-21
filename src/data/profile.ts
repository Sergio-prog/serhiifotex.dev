export const EMAIL = "serhii.nesterov3@gmail.com";
export const CV_PATH = "/cv.pdf";

export interface Contact {
  id: "github" | "x" | "telegram" | "discord" | "linkedin" | "email" | "cv";
  label: string;
  handle: string;
  href?: string;
  copyValue?: string;
}

export const contacts: Contact[] = [
  {
    id: "github",
    label: "GitHub",
    handle: "Sergio-prog",
    href: "https://github.com/Sergio-prog",
  },
  { id: "x", label: "Twitter", handle: "@0xFotex", href: "https://x.com/0xFotex" },
  {
    id: "telegram",
    label: "Telegram",
    handle: "@fotex_24",
    href: "https://t.me/fotex_24",
  },
  { id: "discord", label: "Discord", handle: "@fotex", copyValue: "@fotex" },
  {
    id: "linkedin",
    label: "LinkedIn",
    handle: "sergey-nesterov",
    href: "https://www.linkedin.com/in/sergey-nesterov/",
  },
  { id: "email", label: "Email", handle: EMAIL, href: `mailto:${EMAIL}` },
  { id: "cv", label: "CV", handle: "cv.pdf", href: CV_PATH },
];

export interface Role {
  period: string;
  title: string;
  company: string;
  summary: string;
}

export const roles: Role[] = [
  {
    period: "Jun 2025 – now",
    title: "Backend developer",
    company: "Finup",
    summary:
      "Virtual cards for online businesses, topped up with crypto. Bank integrations, crypto deposit processing and observability.",
  },
  {
    period: "Apr 2025 – Mar 2026",
    title: "Fullstack developer",
    company: "AImpact.dev",
    summary:
      "Web3 apps built by chatting with AI. Frontend and backend from the start, mostly the AI side: tools, context management, and launchpad integrations.",
  },
  {
    period: "Nov 2024 – Feb 2025",
    title: "Python backend developer",
    company: "Generect",
    summary:
      "B2B lead search on top of LinkedIn data. Lead processing, filters, and the first LLM steps in the pipeline.",
  },
  {
    period: "Jan – Jun 2024",
    title: "Junior backend developer",
    company: "Finup",
    summary:
      "Early days of the API: first integrations, first version of crypto processing, the docs.",
  },
];

export const hackathonProjects = [
  "TerminalX",
  "Orius Finance",
  "govAI",
  "QuestHook",
  "SentiAI",
  "AImpact.dev",
];

export const toolbox = [
  {
    area: "Hackathons",
    tools: `Seven wins: five at ETHKyiv, one on TON, one at Solana Colosseum. ${hackathonProjects.join(", ")}.`,
  },
  {
    area: "Backend",
    tools:
      "TypeScript (NestJS, Hono, tRPC), Python (FastAPI, Django), PostgreSQL, Redis, Kafka",
  },
  {
    area: "Frontend",
    tools: "React, Next.js, TanStack, Tailwind",
  },
  {
    area: "On-chain",
    tools: "Solidity, Foundry, Hardhat, Chainlink, EVM and Solana",
  },
  {
    area: "AI",
    tools: "Agents, tool design, context management",
  },
  {
    area: "Ops",
    tools: "Docker, GitHub Actions, AWS, Grafana, Sentry",
  },
];
