import { StrictMode } from "react";
import { Analytics } from "@vercel/analytics/react";
import { ToastContainer } from "react-toastify";
import App from "./App";
import Snow from "./components/Snow";

export default function Root({ path }: { path: string }) {
  return (
    <StrictMode>
      <App path={path} />
      <Snow />
      <ToastContainer />
      <Analytics />
    </StrictMode>
  );
}
