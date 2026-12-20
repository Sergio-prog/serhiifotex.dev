import { ArrowUpRightIcon, XLogoIcon } from "@phosphor-icons/react";
import { ReactNode, useState } from "react";
import { posts } from "../content/posts";
import { Project, projects } from "../data/projects";
import { postPath } from "../routes";
import { formatMonth } from "../utils/formatDate";
import { useHydrated } from "../utils/useHydrated";
import Block from "./Block";
import ImageLightbox from "./ImageLightbox";
import { ProjectStatus } from "./ProjectLinks";
import { isNew, projectHref } from "../utils/project";

type Entry =
  | { kind: "shipped"; date: string; project: Project }
  | { kind: "wrote"; date: string; post: (typeof posts)[number] };

const dayFormat = new Intl.DateTimeFormat("en", { day: "2-digit", timeZone: "UTC" });

const entries: Entry[] = [
  ...projects.map((project): Entry => ({ kind: "shipped", date: project.createdAt, project })),
  ...posts.map((post): Entry => ({ kind: "wrote", date: post.date, post })),
].sort((a, b) => b.date.localeCompare(a.date));

const months = entries.reduce<{ month: string; entries: Entry[] }[]>((groups, entry) => {
  const month = formatMonth(entry.date);
  const current = groups.at(-1);

  if (current?.month === month) {
    current.entries.push(entry);
  } else {
    groups.push({ month, entries: [entry] });
  }

  return groups;
}, []);

export default function ShipLog() {
  const [preview, setPreview] = useState<Project | null>(null);
  const hydrated = useHydrated();

  return (
    <Block id="log" title="Log" lead="Everything I shipped or wrote, newest first.">
      <div className="grid gap-10">
        {months.map((group) => (
          <section key={group.month} aria-label={group.month}>
            <h3 className="text-sm font-medium text-sand/65">{group.month}</h3>
            <ol className="mt-2">
              {group.entries.map((entry) => (
                <li
                  key={entry.kind === "shipped" ? entry.project.name : entry.post.slug}
                  id={entry.kind === "wrote" ? entry.post.slug : undefined}
                  className="border-t border-sand/8 first:border-t-0"
                >
                  {entry.kind === "shipped" ? (
                    <ShippedRow
                      project={entry.project}
                      showNew={hydrated && isNew(entry.date)}
                      onPreview={() => setPreview(entry.project)}
                    />
                  ) : (
                    <WroteRow post={entry.post} />
                  )}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      {preview?.image && (
        <ImageLightbox
          src={preview.image}
          alt={`${preview.name} preview`}
          onClose={() => setPreview(null)}
        />
      )}
    </Block>
  );
}

function Row({
  date,
  kind,
  children,
}: {
  date: string;
  kind: Entry["kind"];
  children: ReactNode;
}) {
  return (
    <div className="group relative grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-4 py-4 sm:grid-cols-[2.25rem_4.5rem_minmax(0,1fr)]">
      <time dateTime={date} className="pt-0.5 text-sm tabular-nums text-sand/65">
        {dayFormat.format(new Date(date))}
      </time>
      <span className="hidden pt-0.5 text-sm text-sand/65 sm:block">{kind}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function ShippedRow({
  project,
  showNew,
  onPreview,
}: {
  project: Project;
  showNew: boolean;
  onPreview: () => void;
}) {
  const href = projectHref(project);

  return (
    <Row date={project.createdAt} kind="shipped">
      <div className="flex gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-sand">
              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors duration-150 after:absolute after:inset-0 group-hover:text-cream"
                >
                  {project.name}
                </a>
              ) : (
                project.name
              )}
            </span>
            {href && <ArrowUpRightIcon className="row-arrow h-3.5 w-3.5 shrink-0 text-cream" />}
            <ProjectStatus status={project.status} showNew={showNew} />
          </div>
          <p className="mt-1 line-clamp-2 text-[0.95rem] leading-6 text-sand/65">
            {project.description}
          </p>
          <p className="mt-1.5 text-xs text-sand/65">
            {project.stack.join(" · ")}
            {project.site && project.repo && (
              <a
                href={project.repo}
                target="_blank"
                rel="noreferrer"
                className="relative z-10 ml-3 underline decoration-sand/30 underline-offset-2 transition-colors duration-150 hover:text-cream"
              >
                source
              </a>
            )}
          </p>
        </div>
        {project.image && (
          <button
            type="button"
            onClick={onPreview}
            aria-label={`Open ${project.name} preview`}
            className="pressable relative z-10 aspect-[16/10] w-20 shrink-0 cursor-zoom-in self-start overflow-hidden rounded-lg border border-sand/12 bg-ink transition-colors duration-150 hover:border-sand/40 sm:w-28"
          >
            <img
              src={project.image}
              alt=""
              loading="lazy"
              className={`h-full w-full object-cover object-left-top ${project.status ? "saturate-[.4]" : ""}`}
            />
          </button>
        )}
      </div>
    </Row>
  );
}

function WroteRow({ post }: { post: (typeof posts)[number] }) {
  return (
    <Row date={post.date} kind="wrote">
      <a href={postPath(post.slug)} className="block after:absolute after:inset-0">
        <span className="flex items-center gap-2">
          <span className="font-medium text-sand transition-colors duration-150 group-hover:text-cream">
            {post.title}
          </span>
          {post.xPost && (
            <XLogoIcon aria-label="Originally posted on X" className="h-3.5 w-3.5 shrink-0 text-sand/40" />
          )}
        </span>
        <span className="mt-1 block text-[0.95rem] leading-6 text-sand/65">
          {post.description} · {post.readingMinutes} min
        </span>
      </a>
    </Row>
  );
}
