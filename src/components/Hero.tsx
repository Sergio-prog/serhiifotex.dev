import { CSSProperties, ReactNode } from "react";
import { NOW } from "../data/profile";
import ContactLinks from "./ContactLinks";
import ShaderToy from "./ShaderToy";

const rise = (step: number) => ({ "--rise": step }) as CSSProperties;

export default function Hero() {
  return (
    <section className="px-5 sm:px-8">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between py-6 text-sm">
        <a href="/" className="font-display text-sand transition-colors duration-150 hover:text-cream">
          fotex
        </a>
        <nav className="flex items-center gap-5 text-sand/65 sm:gap-7">
          <NavLink href="#picks">Picks</NavLink>
          <NavLink href="#log">Log</NavLink>
          <NavLink href="#about">About</NavLink>
        </nav>
      </header>

      <div className="mx-auto w-full max-w-3xl pb-16 pt-10 sm:pt-16">
        <h1 className="hero-rise font-display text-[clamp(2rem,6vw,3.25rem)] leading-[1.05] tracking-[-0.02em] text-cream">
          Serhii Nesterov
        </h1>
        <p
          className="hero-rise mt-5 max-w-[56ch] text-lg leading-8 text-sand/80"
          style={rise(1)}
        >
          Fullstack and web3 engineer in Warsaw. I build a small thing most
          weeks: crypto tools, stuff for AI agents, toys for my own terminal.
        </p>
        <p
          className="hero-rise mt-4 flex items-center gap-2.5 text-sm text-sand/65"
          style={rise(2)}
        >
          <span className="relative flex h-2 w-2">
            <span className="now-ping absolute inline-flex h-full w-full rounded-full bg-cream/60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-cream" />
          </span>
          Now: {NOW}
        </p>
        <div className="hero-rise mt-7" style={rise(3)}>
          <ContactLinks withIcons />
        </div>
        <div className="hero-rise mt-12" style={rise(4)}>
          <ShaderToy />
        </div>
      </div>
    </section>
  );
}

function NavLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="transition-colors duration-150 hover:text-sand">
      {children}
    </a>
  );
}
