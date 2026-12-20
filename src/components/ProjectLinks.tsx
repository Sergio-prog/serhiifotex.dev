import { GithubLogoIcon, GlobeIcon, PackageIcon, SnowflakeIcon } from "@phosphor-icons/react";
import { ReactNode } from "react";
import { Project } from "../data/projects";

export function ProjectLinks({ project }: { project: Project }) {
  return (
    <span className="flex flex-wrap items-center gap-2 text-sm">
      {project.site && (
        <ProjectLink href={project.site} label={`${project.name} website`}>
          <GlobeIcon className="h-3.5 w-3.5" />
          Visit
        </ProjectLink>
      )}
      {project.repo && (
        <ProjectLink href={project.repo} label={`${project.name} source on GitHub`}>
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
  );
}

export function ProjectStatus({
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
