import { useId } from "react";

import { cn } from "@/lib/utils";

export function NexoriaIcon({
  className,
  variant = "color",
  ...props
}) {
  const gradientId = `nexoria-gradient-${useId().replace(/:/g, "")}`;
  const mono = variant === "mono";

  const background = mono ? "currentColor" : "var(--sidebar)";
  const foreground = mono ? "var(--background)" : `url(#${gradientId})`;

  return (
    <svg
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={cn("shrink-0", className)}
      {...props}
    >
      {!mono && (
        <defs>
          <linearGradient
            id={gradientId}
            x1="12"
            y1="52"
            x2="52"
            y2="12"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="var(--primary)" />
            <stop offset=".55" stopColor="var(--accent-foreground)" />
            <stop offset="1" stopColor="var(--primary-hover)" />
          </linearGradient>
        </defs>
      )}

      <rect
        x="1"
        y="1"
        width="62"
        height="62"
        rx="16"
        fill={background}
        stroke={mono ? "none" : "var(--border)"}
      />

      <path
        d="M18 46V18L46 46V18"
        stroke={foreground}
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <circle
        cx="18"
        cy="18"
        r="4.5"
        fill={mono ? "var(--background)" : "var(--primary)"}
      />

      <circle
        cx="46"
        cy="18"
        r="4.5"
        fill={mono ? "var(--background)" : "var(--accent-foreground)"}
      />

      <circle
        cx="46"
        cy="46"
        r="4.5"
        fill={mono ? "var(--background)" : "var(--primary-hover)"}
      />
    </svg>
  );
}
