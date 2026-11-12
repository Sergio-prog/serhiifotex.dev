import { hydrateRoot } from "react-dom/client";
import "@fontsource-variable/onest";
import "@fontsource-variable/unbounded";
import "./styles/globals.css";
import Root from "./Root";
import { legacyHashSlug, postPath } from "./routes";
import { printConsoleGreeting } from "./utils/consoleGreeting";

printConsoleGreeting();

const legacySlug = legacyHashSlug(window.location.hash);

if (legacySlug) {
  window.location.replace(postPath(legacySlug));
} else {
  hydrateRoot(
    document.getElementById("root")!,
    <Root path={window.location.pathname} />
  );
}
