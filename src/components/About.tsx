import { EMAIL, roles } from "../data/profile";
import Block from "./Block";
import ContactLinks from "./ContactLinks";

export default function About() {
  return (
    <Block id="about" title="About">
      <div className="max-w-[60ch] space-y-4 leading-7 text-sand/75">
        <p>
          I'm from Ukraine and live in Warsaw. By day I write backend at Finup:
          virtual cards that people top up with crypto. The rest of the time I
          build whatever I'm curious about that week and put it here.
        </p>
        <p>
          Seven hackathon wins so far, five of them at ETHKyiv. I like crypto,
          shaders, games and good terminal tools.
        </p>
      </div>

      <ol className="mt-10">
        {roles.map((role) => (
          <li
            key={`${role.company}-${role.period}`}
            className="grid gap-1 border-t border-sand/8 py-4 first:border-t-0 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-6"
          >
            <p className="text-sm tabular-nums text-sand/65 sm:pt-0.5">{role.period}</p>
            <div>
              <h3 className="font-medium text-sand">
                {role.title}, {role.company}
              </h3>
              <p className="mt-1 text-[0.95rem] leading-6 text-sand/65">{role.summary}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-12">
        <p className="text-sand/65">Email is the fastest way to reach me.</p>
        <a
          href={`mailto:${EMAIL}`}
          className="mt-2 inline-block font-display text-[clamp(1.05rem,2.6vw,1.4rem)] text-sand underline decoration-sand/25 underline-offset-4 transition-colors duration-150 hover:text-cream hover:decoration-cream"
        >
          {EMAIL}
        </a>
        <div className="mt-6">
          <ContactLinks exclude={["email"]} />
        </div>
      </div>
    </Block>
  );
}
