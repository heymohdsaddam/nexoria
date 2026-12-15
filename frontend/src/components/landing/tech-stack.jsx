import { Braces, Database, Layers3, Sparkles } from "lucide-react";
import { GithubLogoIcon } from "@phosphor-icons/react";

const technologies = [
  { label: "React", icon: Braces },
  { label: "Spring Boot", icon: Layers3 },
  { label: "GitHub", icon: GithubLogoIcon },
  { label: "Gemini AI", icon: Sparkles },
  { label: "PostgreSQL", icon: Database },
  { label: "pgvector", icon: Database },
  { label: "RAG", icon: Layers3 },
];

export default function TechStack() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-md">
            <p className="text-sm font-semibold text-primary">Under the hood</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">Built on a modern, practical stack.</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">The technologies powering Nexoria’s repository intelligence.</p>
          </div>
          <ul className="flex flex-wrap gap-2.5" aria-label="Nexoria technologies">
            {technologies.map(({ label, icon: Icon }) => (
              <li key={label} className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3.5 py-2 text-sm font-medium text-foreground/80">
                <Icon className="size-4 text-primary" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
