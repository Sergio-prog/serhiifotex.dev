import {
  DiscordLogoIcon,
  EnvelopeSimpleIcon,
  GithubLogoIcon,
  Icon,
  LinkedinLogoIcon,
  ReadCvLogoIcon,
  TelegramLogoIcon,
  XLogoIcon,
} from "@phosphor-icons/react";
import { Contact, contacts } from "../data/profile";
import CopyButton from "./CopyButton";

const icons: Record<Contact["id"], Icon> = {
  github: GithubLogoIcon,
  x: XLogoIcon,
  telegram: TelegramLogoIcon,
  discord: DiscordLogoIcon,
  linkedin: LinkedinLogoIcon,
  email: EnvelopeSimpleIcon,
  cv: ReadCvLogoIcon,
};

const underline =
  "underline decoration-sand/30 underline-offset-4 transition-colors duration-150";

const itemClass =
  "group/contact inline-flex items-center gap-2 transition-colors duration-150 hover:text-cream";

export default function ContactLinks({
  withIcons = false,
  exclude = [],
}: {
  withIcons?: boolean;
  exclude?: Contact["id"][];
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sand/70">
      {contacts
        .filter((contact) => !exclude.includes(contact.id))
        .map((contact) => (
          <ContactItem
            key={contact.id}
            contact={contact}
            withIcons={withIcons}
          />
        ))}
    </div>
  );
}

function ContactItem({
  contact,
  withIcons,
}: {
  contact: Contact;
  withIcons: boolean;
}) {
  const IconComponent = icons[contact.id];
  const icon = withIcons ? (
    <IconComponent className="h-[18px] w-[18px] shrink-0 text-sand/45 transition-colors duration-150 group-hover/contact:text-cream" />
  ) : null;

  if (contact.copyValue) {
    return (
      <CopyButton
        value={contact.copyValue}
        label={`Copy ${contact.label} username ${contact.handle}`}
        className={itemClass}
        labelClassName={`${underline} decoration-dotted group-hover/contact:decoration-cream`}
        trailing={icon}
      >
        {contact.label}
      </CopyButton>
    );
  }

  const external = contact.href?.startsWith("https://");

  return (
    <a
      href={contact.href}
      target={contact.id === "email" ? undefined : "_blank"}
      rel={external ? "me noopener noreferrer" : "noreferrer"}
      title={contact.handle}
      className={itemClass}
    >
      <span className={`${underline} group-hover/contact:decoration-cream`}>
        {contact.label}
      </span>
      {icon}
    </a>
  );
}
