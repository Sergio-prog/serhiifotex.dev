import { Project } from "../data/projects";

const NEW_BADGE_DAYS = 10;

export function isNew(createdAt: string) {
  return Date.now() - new Date(createdAt).getTime() < NEW_BADGE_DAYS * 86_400_000;
}

export function projectHref(project: Project) {
  return project.site ?? project.repo;
}
