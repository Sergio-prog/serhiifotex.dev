import { ReactNode } from "react";

export default function Block({
  id,
  title,
  lead,
  children,
}: {
  id: string;
  title: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-8 px-5 sm:px-8">
      <div className="mx-auto w-full max-w-3xl border-t border-sand/12 py-14 sm:py-20">
        <h2 className="font-display text-xl text-cream">{title}</h2>
        {lead && <p className="mt-2 text-sand/65">{lead}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}
