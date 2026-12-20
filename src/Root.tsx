import { StrictMode } from "react";
import { Analytics } from "@vercel/analytics/react";
import App from "./App";
import Toaster from "./components/Toaster";

export default function Root({ path }: { path: string }) {
  return (
    <StrictMode>
      <App path={path} />
      <Toaster />
      <Analytics />
    </StrictMode>
  );
}
