import { CSSProperties, ReactNode } from "react";
import ContactLinks from "./ContactLinks";
import MatrixRain from "./MatrixRain";

const rise = (step: number) => ({ "--rise": step }) as CSSProperties;

export default function Hero({ storm }: { storm: boolean }) {
  return (
    <section className="relative">
      <MatrixRain storm={storm} />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-end px-5 py-6 text-sm sm:px-8">
        <nav className="flex items-center gap-5 text-sand/60 sm:gap-7">
          <NavLink href="#projects">Projects</NavLink>
          <NavLink href="#posts">Posts</NavLink>
          <NavLink href="#experience">Experience</NavLink>
        </nav>
      </header>

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-20 pt-10 sm:px-8 sm:pt-20 lg:pb-32">
        <h1
          className="hero-rise font-display text-[clamp(2.5rem,9.4vw,7.25rem)] font-normal leading-[0.98] tracking-[-0.02em] text-cream"
          style={rise(0)}
        >
          Serhii Nesterov
        </h1>
        <p
          className="hero-rise mt-8 max-w-[52ch] text-xl leading-8 text-sand/80"
          style={rise(1)}
        >
          Fullstack and Web3 engineer. I just like building things.
        </p>
        <div className="hero-rise mt-8" style={rise(2)}>
          <ContactLinks withIcons />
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
