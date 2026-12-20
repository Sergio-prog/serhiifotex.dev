import { useEffect, useRef, useState } from "react";
import { toast } from "@ui-sdk/react/toast";
import About from "./components/About";
import Hero from "./components/Hero";
import MatrixRain from "./components/MatrixRain";
import NotFound from "./components/NotFound";
import PostPage from "./components/PostPage";
import Picks from "./components/Picks";
import ShipLog from "./components/ShipLog";
import { allPosts } from "./content/posts";
import { isHomePath, postSlugFromPath } from "./routes";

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

      if (konamiProgress === KONAMI_SEQUENCE.length) {
        konamiProgress = 0;
        setStorm(true);
        toast("Wake up, Neo...", { id: "konami", duration: 2500 });
        window.clearTimeout(stormTimeout);
        stormTimeout = window.setTimeout(() => setStorm(false), 8000);
      }

      if (key.length === 1) {
        typedBuffer = (typedBuffer + key).slice(-4);

        if (typedBuffer === "sudo") {
          typedBuffer = "";
          toast.error(
            "user is not in the sudoers file. This incident will be reported.",
            { id: "sudo", duration: 3000 }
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
      toast.info("File saved... wait, what?", { duration: 2000 });
    };

    window.addEventListener("keydown", handleKeyPress);

    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  }, []);

  const handleLazySignClick = () => {
    document.body.classList.add("comic-mode");
    toast("happy now? :)", { id: "comic", duration: 2000 });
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
      {storm && <MatrixRain storm />}
      <Hero />
      <Picks />
      <ShipLog />
      <About />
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
