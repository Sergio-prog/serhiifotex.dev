import {
  ArrowUpRightIcon,
  GithubLogoIcon,
  GlobeIcon,
  PackageIcon,
  SnowflakeIcon,
} from "@phosphor-icons/react";
import { ReactNode, useState } from "react";
import { Project, projects } from "../data/projects";
import { classNames } from "../utils/classnames";
import { formatMonth } from "../utils/formatDate";
import { useHydrated } from "../utils/useHydrated";
import ImageLightbox from "./ImageLightbox";
import Section from "./Section";

const NEW_BADGE_DAYS = 10;

function isNew(createdAt: string) {
  return Date.now() - new Date(createdAt).getTime() < NEW_BADGE_DAYS * 86_400_000;
}

export default function ProjectsSection() {
  const [previewImage, setPreviewImage] = useState<Project | null>(null);
  const hydrated = useHydrated();

  return (
    <Section
      id="projects"
      title="Projects"
      lead="Things I built on my own. Most are live, most are open source."
    >
      <ul>
        {projects.map((project) => (
          <li
            key={project.name}
            className="border-t border-sand/10 first:border-t-0"
          >
            <ProjectRow
              project={project}
              showNew={hydrated && isNew(project.createdAt)}
              onPreview={() => setPreviewImage(project)}
            />
          </li>
        ))}
      </ul>

      {previewImage?.image && (
        <ImageLightbox
          src={previewImage.image}
          alt={`${previewImage.name} preview`}
          onClose={() => setPreviewImage(null)}
        />
      )}
    </Section>
  );
}

function ProjectRow({
  project,
  showNew,
  onPreview,
}: {
  project: Project;
  showNew: boolean;
  onPreview: () => void;
}) {
  const primaryLink = project.site ?? project.repo;
  const frozen = project.status === "frozen";

  return (
    <article className="group relative grid gap-5 py-7 sm:grid-cols-[216px_minmax(0,1fr)] sm:gap-7">
      {project.image && (
        <button
          type="button"
          onClick={onPreview}
          aria-label={`Open ${project.name} preview`}
          className="pressable relative z-10 aspect-[16/10] w-full cursor-zoom-in overflow-hidden rounded-xl border border-sand/12 bg-ink transition-colors duration-150 hover:border-sand/40"
        >
          <img
            src={project.image}
            alt={`${project.name} preview`}
            loading="lazy"
            className={classNames(
              "h-full w-full object-cover object-left-top",
              frozen ? "contrast-[.9] saturate-[.4]" : ""
            )}
          />
        </button>
      )}

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h3 className="font-display text-xl text-sand">
            {primaryLink ? (
              <a
                href={primaryLink}
                target="_blank"
                rel="noreferrer"
                className="transition-colors duration-150 after:absolute after:inset-0 group-hover:text-cream"
              >
                {project.name}
              </a>
            ) : (
              project.name
            )}
          </h3>
          {primaryLink && (
            <ArrowUpRightIcon className="row-arrow h-4 w-4 shrink-0 text-cream" />
          )}
          <ProjectStatus status={project.status} showNew={showNew} />
        </div>

        <p className="mt-2 max-w-[68ch] leading-7 text-sand/70">
          {project.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
          <span className="text-sand/45">
            {project.stack.join(", ")}
            <span className="mx-2 text-sand/25">/</span>
            {formatMonth(project.createdAt)}
          </span>
          <span className="flex items-center gap-2">
            {project.site && (
              <ProjectLink href={project.site} label={`${project.name} website`}>
                <GlobeIcon className="h-3.5 w-3.5" />
                Visit
              </ProjectLink>
            )}
            {project.repo && (
              <ProjectLink
                href={project.repo}
                label={`${project.name} source on GitHub`}
              >
                <GithubLogoIcon className="h-3.5 w-3.5" />
                Source
              </ProjectLink>
            )}
            {project.pypi && (
              <ProjectLink href={project.pypi} label={`${project.name} on PyPI`}>
                <PackageIcon className="h-3.5 w-3.5" />
                PyPI
              </ProjectLink>
            )}
          </span>
        </div>
      </div>
    </article>
  );
}

function ProjectStatus({
  status,
  showNew,
}: {
  status?: Project["status"];
  showNew: boolean;
}) {
  if (status === "frozen") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-ice/40 bg-ice/8 px-2 py-0.5 text-xs font-semibold text-ice/85">
        <SnowflakeIcon className="h-3 w-3" />
        frozen
      </span>
    );
  }

  if (status === "archived") {
    return (
      <span className="rounded-full border border-sand/20 px-2 py-0.5 text-xs font-semibold text-sand/55">
        archived
      </span>
    );
  }

  if (!showNew) return null;

  return (
    <span className="rounded-full bg-cream px-2 py-0.5 text-xs font-bold text-night">
      new
    </span>
  );
}

function ProjectLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="pressable relative z-10 inline-flex items-center gap-1.5 rounded-full border border-sand/15 px-3 py-1.5 font-medium text-sand/65 transition-colors duration-150 hover:border-sand/45 hover:text-sand"
    >
      {children}
    </a>
  );
}
