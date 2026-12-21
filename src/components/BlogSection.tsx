import { ArrowRightIcon, XLogoIcon } from "@phosphor-icons/react";
import { posts } from "../content/posts";
import { postPath } from "../routes";
import { formatDate } from "../utils/formatDate";
import Section from "./Section";

export default function BlogSection() {
  return (
    <Section
      id="posts"
      title="Posts"
      lead="Notes, drafts, and tiny engineering traps."
    >
      <ol>
        {posts.map((post) => (
          <li
            key={post.slug}
            id={post.slug}
            className="border-t border-sand/10 first:border-t-0"
          >
            <a
              href={postPath(post.slug)}
              className="group grid gap-2 py-6 sm:grid-cols-[176px_minmax(0,1fr)] sm:gap-7"
            >
              <span className="flex items-center gap-2 self-start pt-1 text-sm tabular-nums text-sand/45">
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                {post.xPost && (
                  <span
                    role="img"
                    aria-label="Originally posted on X"
                    title="Originally posted on X"
                    className="inline-flex"
                  >
                    <XLogoIcon className="h-3.5 w-3.5" />
                  </span>
                )}
              </span>
              <span>
                <span className="flex items-center gap-2.5">
                  <span className="font-display text-xl text-sand transition-colors duration-150 group-hover:text-cream">
                    {post.title}
                  </span>
                  <ArrowRightIcon className="row-arrow h-4 w-4 shrink-0 text-cream" />
                </span>
                <span className="mt-2 block max-w-[68ch] leading-7 text-sand/70">
                  {post.description}
                </span>
                <span className="mt-2 block text-sm text-sand/45">
                  {post.readingMinutes} min read
                </span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </Section>
  );
}
