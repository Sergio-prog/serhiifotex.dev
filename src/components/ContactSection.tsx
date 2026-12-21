import { EMAIL } from "../data/profile";
import ContactLinks from "./ContactLinks";
import Section from "./Section";

export default function ContactSection() {
  return (
    <Section
      id="contact"
      title="Say hi"
      lead="Email is the fastest way to reach me."
    >
      <a
        href={`mailto:${EMAIL}`}
        className="font-display text-[clamp(1.05rem,2.6vw,1.5rem)] text-sand underline decoration-sand/25 underline-offset-4 transition-colors duration-150 hover:text-cream hover:decoration-cream"
      >
        {EMAIL}
      </a>

      <div className="mt-7">
        <ContactLinks exclude={["email"]} />
      </div>
    </Section>
  );
}
