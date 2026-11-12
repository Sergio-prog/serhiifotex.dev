import { roles, toolbox } from "../data/profile";
import Section from "./Section";

export default function ExperienceSection() {
  return (
    <Section
      id="experience"
      title="Experience"
      lead="Where I have worked, and what I usually reach for."
    >
      <ol>
        {roles.map((role) => (
          <li
            key={`${role.company}-${role.period}`}
            className="grid gap-2 border-t border-sand/10 py-6 first:border-t-0 first:pt-0 sm:grid-cols-[176px_minmax(0,1fr)] sm:gap-7"
          >
            <p className="pt-0.5 text-sm tabular-nums text-sand/45">
              {role.period}
            </p>
            <div>
              <h3 className="text-lg font-semibold text-sand">
                {role.title}, {role.company}
              </h3>
              <p className="mt-1.5 max-w-[68ch] leading-7 text-sand/70">
                {role.summary}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <dl className="mt-4 grid border-t border-sand/10 pt-8 gap-x-7 gap-y-4 sm:grid-cols-[176px_minmax(0,1fr)]">
        {toolbox.map((group) => (
          <div key={group.area} className="contents">
            <dt className="text-sm text-sand/45 sm:pt-0.5">{group.area}</dt>
            <dd className="-mt-3 leading-7 text-sand/75 sm:mt-0">
              {group.tools}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
