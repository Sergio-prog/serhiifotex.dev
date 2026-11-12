import { ReactNode, useRef, useState } from "react";
import { classNames } from "../utils/classnames";

export default function CopyButton({
  value,
  label,
  className,
  labelClassName,
  trailing,
  children,
}: {
  value: string;
  label: string;
  className?: string;
  labelClassName?: string;
  trailing?: ReactNode;
  children: ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  const resetTimeout = useRef(0);

  const handleClick = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return;
    }

    setCopied(true);
    window.clearTimeout(resetTimeout.current);
    resetTimeout.current = window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      title={label}
      className={classNames("pressable cursor-pointer", className)}
    >
      <span className="inline-grid justify-items-start">
        <span
          className={classNames(
            "copy-label col-start-1 row-start-1",
            labelClassName,
            copied ? "copy-label-hidden" : ""
          )}
        >
          {children}
        </span>
        <span
          aria-live="polite"
          className={classNames(
            "copy-label col-start-1 row-start-1 text-cream",
            copied ? "" : "copy-label-hidden"
          )}
        >
          {copied ? "Copied" : ""}
        </span>
      </span>
      {trailing}
    </button>
  );
}
