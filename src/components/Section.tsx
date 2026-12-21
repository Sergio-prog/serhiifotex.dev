import { ReactNode } from "react";

export default function Section({
  id,
  title,
  lead,
  children,
}: {
  id: string;
  title: string;
  lead: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-8 px-5 sm:px-8">
      <div className="mx-auto grid w-full max-w-6xl gap-8 border-t border-sand/12 py-16 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16 lg:py-24">
        <div className="lg:sticky lg:top-10 lg:h-fit">
          <h2 className="font-display text-2xl text-cream">{title}</h2>
          <p className="mt-3 max-w-[32ch] leading-7 text-sand/60">{lead}</p>
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
