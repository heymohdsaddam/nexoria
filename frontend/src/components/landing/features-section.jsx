import {
  Braces,
  FileSearch2,
  GitBranch,
  MessageSquareText,
  Network,
} from "lucide-react";
import { GithubLogoIcon } from "@phosphor-icons/react";

const features = [
  {
    title: "GitHub Repository Integration",
    description: "Bring your repositories into one place and connect the code you want to understand.",
    icon: GithubLogoIcon,
    detail: <span className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs text-muted-foreground"><GitBranch className="size-3.5 text-primary" /> owner / repository</span>,
    size: "md:col-span-7",
  },
  {
    title: "Intelligent Code Indexing",
    description: "Turn repository files into searchable context for questions about your project.",
    icon: FileSearch2,
    detail: <div className="flex items-center gap-1.5" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((item) => <span key={item} className={`h-1.5 rounded-full ${item < 4 ? "w-7 bg-primary/60" : "w-4 bg-muted"}`} />)}</div>,
    size: "md:col-span-5",
  },
  {
    title: "AI-Powered Code Chat",
    description: "Ask natural language questions and explore implementation details conversationally.",
    icon: MessageSquareText,
    detail: <div className="space-y-2" aria-hidden="true"><div className="ml-auto h-5 w-3/4 rounded-md bg-primary/10" /><div className="h-5 w-full rounded-md bg-muted" /><div className="h-5 w-2/3 rounded-md bg-muted" /></div>,
    size: "md:col-span-4",
  },
  {
    title: "Context-Aware Answers",
    description: "Responses use retrieved repository context instead of relying on generic guesswork.",
    icon: Braces,
    detail: <div className="rounded-lg border border-border bg-background px-3 py-2 font-mono text-[10px] text-muted-foreground"><span className="text-primary">context</span> {"->"} answer</div>,
    size: "md:col-span-4",
  },
  {
    title: "Source Code Citations",
    description: "Trace explanations back to the files and code that informed the response.",
    icon: FileSearch2,
    detail: <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1.5 text-[10px] text-muted-foreground"><Braces className="size-3 text-primary" /> src/auth/config.java:24</span>,
    size: "md:col-span-4",
  },
  {
    title: "Repository Understanding",
    description: "Navigate architecture, business logic, and relationships across your codebase.",
    icon: Network,
    detail: <div className="flex items-center gap-2 text-[10px] text-muted-foreground" aria-hidden="true"><span className="rounded-md border border-border bg-background px-2 py-1">API</span><span className="h-px w-5 bg-primary/50" /><span className="rounded-md border border-border bg-background px-2 py-1">Service</span><span className="h-px w-5 bg-primary/50" /><span className="rounded-md border border-border bg-background px-2 py-1">Data</span></div>,
    size: "md:col-span-12",
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-primary">Built for the way developers think</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Everything you need to understand your codebase.</h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground">A focused workspace for exploring repositories and getting grounded answers about the code that matters.</p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-12">
          {features.map(({ title, description, icon: Icon, detail, size }) => (
            <article key={title} className={`group relative flex min-h-56 flex-col overflow-hidden rounded-2xl border border-border/80 bg-card p-6 transition-colors hover:border-primary/30 motion-reduce:transition-none ${size}`}>
              <div className="pointer-events-none absolute -right-10 -top-12 size-36 rounded-full bg-primary/5 blur-2xl transition-opacity motion-reduce:transition-none group-hover:opacity-100" />
              <div className="relative flex size-10 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </div>
              <h3 className="relative mt-5 text-lg font-semibold tracking-tight">{title}</h3>
              <p className="relative mt-2 max-w-lg text-sm leading-6 text-muted-foreground">{description}</p>
              <div className="relative mt-auto pt-5">{detail}</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
