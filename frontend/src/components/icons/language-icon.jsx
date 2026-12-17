import { Code2 } from "lucide-react";

import { cn } from "@/lib/utils";

const languageStyles = {
  TypeScript: "bg-sky-500 text-white",
  JavaScript: "bg-amber-400 text-zinc-950",
  Java: "bg-orange-500 text-white",
  Python: "bg-emerald-500 text-white",
  Go: "bg-cyan-500 text-white",
  Rust: "bg-orange-700 text-white",
  Kotlin: "bg-violet-500 text-white",
};

export function LanguageIcon({ language, size = "md", className }) {
  const sizes = {
    sm: "size-6",
    md: "size-9",
    lg: "size-12",
  };
  const iconSizes = {
    sm: "size-3",
    md: "size-4",
    lg: "size-5",
  };

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-lg",
        sizes[size],
        languageStyles[language] ?? "bg-muted text-muted-foreground",
        className,
      )}
      title={language?.trim() || "Unknown"}
    >
      <Code2 className={iconSizes[size]} aria-hidden="true" />
    </span>
  );
}
