import { QuestionIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import BlogSection from "./components/BlogSection";
import ContactSection from "./components/ContactSection";
import ExperienceSection from "./components/ExperienceSection";
import Hero from "./components/Hero";
import NotFound from "./components/NotFound";
import PostPage from "./components/PostPage";
import ProjectsSection from "./components/ProjectsSection";
import { allPosts } from "./content/posts";
import { isHomePath, postSlugFromPath } from "./routes";
import { isSnowSeason } from "./utils/season";

const KONAMI_SEQUENCE = [
  "arrowup",
  "arrowup",
  "arrowdown",
  "arrowdown",
  "arrowleft",
  "arrowright",
  "arrowleft",
  "arrowright",
  "b",
  "a",
];

export default function App({ path }: { path: string }) {
  const postSlug = postSlugFromPath(path);
  const post = allPosts.find((item) => item.slug === postSlug);
  const [storm, setStorm] = useState(false);
  const comicTimeout = useRef(0);

  useEffect(() => {
    let konamiProgress = 0;
    let typedBuffer = "";
    let stormTimeout = 0;

    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();

      if (key === KONAMI_SEQUENCE[konamiProgress]) {
        konamiProgress += 1;
      } else {
        konamiProgress = key === KONAMI_SEQUENCE[0] ? 1 : 0;
      }

      if (konamiProgress === KONAMI_SEQUENCE.length && !isSnowSeason(new Date())) {
        konamiProgress = 0;
        setStorm(true);
        toast("Wake up, Neo...", {
          toastId: "konami",
          autoClose: 2500,
          hideProgressBar: true,
        });
        window.clearTimeout(stormTimeout);
        stormTimeout = window.setTimeout(() => setStorm(false), 8000);
      }

      if (key.length === 1) {
        typedBuffer = (typedBuffer + key).slice(-4);

        if (typedBuffer === "sudo") {
          typedBuffer = "";
          toast.error(
            "user is not in the sudoers file. This incident will be reported.",
            { toastId: "sudo", autoClose: 3000, hideProgressBar: true }
          );
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(stormTimeout);
    };
  }, []);

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const ctrl = event.metaKey || event.ctrlKey;

      if (event.key.toLowerCase() !== "s" || !ctrl) {
        return;
      }

      event.preventDefault();
      toast.info("File saved... wait, what?", {
        autoClose: 2000,
        pauseOnHover: false,
        hideProgressBar: true,
        icon: () => <QuestionIcon />,
      });
    };

    window.addEventListener("keydown", handleKeyPress);

    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  }, []);

  const handleLazySignClick = () => {
    document.body.classList.add("comic-mode");
    toast("happy now? :)", {
      toastId: "comic",
      autoClose: 2000,
      hideProgressBar: true,
    });
    window.clearTimeout(comicTimeout.current);
    comicTimeout.current = window.setTimeout(() => {
      document.body.classList.remove("comic-mode");
    }, 4000);
  };

  if (post) {
    return <PostPage post={post} />;
  }

  if (!isHomePath(path)) {
    return <NotFound />;
  }

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden">
      <Hero storm={storm} />
      <ProjectsSection />
      <BlogSection />
      <ExperienceSection />
      <ContactSection />
      <footer className="px-5 pb-10 text-center text-xs text-sand/35">
        <button
          type="button"
          onClick={handleLazySignClick}
          className="select-none text-sand/30 transition-colors duration-150 hover:text-sand/55"
        >
          I`m too lazy to make a good design. sry {":)"}
        </button>
        <p className="mt-2">© {new Date().getFullYear()} Serhii Nesterov</p>
      </footer>
    </main>
  );
}
