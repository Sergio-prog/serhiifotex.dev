import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Project, projects } from "../data/projects";
import Block from "./Block";
import ImageLightbox from "./ImageLightbox";
import { ProjectLinks } from "./ProjectLinks";
import { projectHref } from "../utils/project";

const picks = projects.filter((project) => project.pinned);

export default function Picks() {
  const [preview, setPreview] = useState<Project | null>(null);

  return (
    <Block id="picks" title="Picks" lead="If you only look at three.">
      <ul className="grid gap-8 sm:grid-cols-3 sm:gap-5">
        {picks.map((project) => (
          <li key={project.name} className="group relative flex flex-col">
            {project.image && (
              <button
                type="button"
                onClick={() => setPreview(project)}
                aria-label={`Open ${project.name} preview`}
                className="pressable relative z-10 aspect-[16/10] w-full cursor-zoom-in overflow-hidden rounded-xl border border-sand/12 bg-ink transition-colors duration-150 hover:border-sand/40"
              >
                <img
                  src={project.image}
                  alt={`${project.name} preview`}
                  loading="lazy"
                  className="h-full w-full object-cover object-left-top"
                />
              </button>
            )}
            <h3 className="mt-4 flex items-center gap-2 font-display text-lg text-sand">
              <a
                href={projectHref(project)}
                target="_blank"
                rel="noreferrer"
                className="transition-colors duration-150 after:absolute after:inset-0 group-hover:text-cream"
              >
                {project.name}
              </a>
              <ArrowUpRightIcon className="row-arrow h-4 w-4 shrink-0 text-cream" />
            </h3>
            <p className="mt-2 line-clamp-4 text-[0.95rem] leading-6 text-sand/65">
              {project.description}
            </p>
            <div className="mt-auto pt-4">
              <ProjectLinks project={project} />
            </div>
          </li>
        ))}
      </ul>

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
