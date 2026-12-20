export interface Project {
  name: string;
  description: string;
  stack: string[];
  createdAt: string;
  repo?: string;
  site?: string;
  pypi?: string;
  image?: string;
  status?: "frozen" | "archived";
  pinned?: boolean;
}

export const projects: Project[] = [
  {
    name: "chainq",
    pinned: true,
    description:
      "One CLI for the crypto world — built for AI agents, pleasant for humans. Prices, balances, gas, DeFi protocols and Hyperliquid perps from a single tool, zero API keys.",
    stack: ["Python", "CLI", "EVM + Solana"],
    createdAt: "2026-07-02",
    repo: "https://github.com/Sergio-prog/chainq",
    site: "https://chainq.serhiifotex.dev",
    pypi: "https://pypi.org/project/chainq/",
    image: "/image/projects/chainq.svg",
  },
  {
    name: "Synesthesia",
    description:
      "Type anything and watch it become a moving visual field. A small judgment model reads the mood, color, shape, energy and texture, then drives the shader in real time.",
    stack: ["TypeScript", "Next.js", "WebGL", "Jev"],
    createdAt: "2026-09-20",
    image: "/image/projects/synesthesia.png",
    status: "archived",
  },
  {
    name: "Price Bird",
    description:
      "Telegram bot for price alerts on tokens, CEX pairs, market caps and NFT floors. Send /alert BTC 10% and it messages you when BTC moves 10%.",
    stack: ["Python", "aiogram", "PostgreSQL", "Redis"],
    createdAt: "2026-05-12",
    repo: "https://github.com/Sergio-prog/price-bird",
    image: "/image/projects/price-bird.png",
  },
  {
    name: "Ghosttype",
    pinned: true,
    description:
      "Font and theme picker for Ghostty. It renders inline specimens through the Kitty graphics protocol, previews every built-in theme, and applies either with one key and a live reload.",
    stack: ["TypeScript", "Bun", "Terminal UI", "macOS"],
    createdAt: "2026-08-30",
    repo: "https://github.com/Sergio-prog/ghosttype",
    image: "/image/projects/ghosttype.png",
  },
  {
    name: "HYPE Console",
    description:
      "Hyperliquid market intelligence built from public, real data: HYPE buybacks, ETF flows, TWAPs, staking, team wallets, and live account executions over interactive candles.",
    stack: ["TypeScript", "TanStack Start", "Bun", "Hyperliquid"],
    createdAt: "2026-07-21",
    site: "https://hype-console.serhiifotex.dev",
    image: "/image/projects/hype-console.png",
  },
  {
    name: "ReconSearch",
    description:
      "Crypto research agent. Drop a ticker or a contract address and get a structured breakdown in seconds: on-chain data, socials, news, red flags.",
    stack: ["TypeScript", "Next.js", "AI agents"],
    createdAt: "2026-04-20",
    site: "https://reconsear.ch",
    image: "/image/projects/reconsearch.png",
    status: "frozen",
  },
  {
    name: "Nowsee",
    pinned: true,
    description:
      "Live visualizer for whatever your Mac is playing. It taps the output mix, so Spotify, a call or a game all work the same. Lives in the menu bar — six modes, ten palettes, no dock icon, no account.",
    stack: ["Swift 6", "SwiftUI", "Metal", "macOS"],
    createdAt: "2026-07-30",
    repo: "https://github.com/Sergio-prog/Nowsee",
    site: "https://nowsee.serhiifotex.dev",
    image: "/image/projects/nowsee.png",
  },
  {
    name: "Fram",
    description:
      "Media editing toolkit with one Python core and three faces: a CLI with interactive TUI, an HTTP API, and a Telegram bot. Crop, compress, convert, cut — same pipeline everywhere.",
    stack: ["Python", "FastAPI", "aiogram", "FFmpeg"],
    createdAt: "2026-05-16",
    repo: "https://github.com/Sergio-prog/fram",
    site: "https://fram.serhiifotex.dev",
    image: "/image/projects/fram.png",
  },
  {
    name: "Recast",
    description:
      "Self-hosted toolbench, every format you need: file conversion, PDF tools, media downloader, URL screenshots, DNS dig, IP inspector, speed test and a private pastebin. Files never leave your machine.",
    stack: ["TypeScript", "TanStack Start", "Bun", "FFmpeg"],
    createdAt: "2026-07-06",
    repo: "https://github.com/Sergio-prog/recast",
    site: "https://recast.serhiifotex.dev",
    image: "/image/projects/recast.png",
  },
  {
    name: "Finance Tracker",
    description:
      "Self-hosted personal finance tracker: expenses, income and subscriptions with charts and customizable themes.",
    stack: ["TypeScript", "React", "Node.js"],
    createdAt: "2026-05-27",
    repo: "https://github.com/Sergio-prog/finance-tracker",
    image: "/image/projects/finance-tracker.png",
    status: "archived",
  },
];
