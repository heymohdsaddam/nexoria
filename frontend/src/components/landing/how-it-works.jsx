import { ArrowRight, MessageCircleQuestion, ScanSearch } from "lucide-react";
import { GithubLogoIcon } from "@phosphor-icons/react";

const steps = [
  {
    number: "01",
    title: "Connect GitHub",
    description: "Authenticate securely and access your repositories.",
    icon: GithubLogoIcon,
  },
  {
    number: "02",
    title: "Index your codebase",
    description: "Process repository files, create chunks and generate embeddings.",
    icon: ScanSearch,
  },
  {
    number: "03",
    title: "Start asking questions",
    description: "Get AI-powered answers grounded in your source code.",
    icon: MessageCircleQuestion,
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 border-y border-border/60 bg-muted/20 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-primary">A simpler way to explore</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">From repository to understanding.</h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground">A clear path from the code you have to the answers you need.</p>
        </div>
        <ol className="relative mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
          {steps.map(({ number, title, description, icon: Icon }, index) => (
            <li key={number} className="relative">
              {index < steps.length - 1 && <div aria-hidden="true" className="absolute left-12 top-6 hidden h-px w-[calc(100%-2rem)] border-t border-dashed border-primary/30 md:block" />}
              <div className="theme-card-shadow theme-glow-border relative flex h-full gap-4 rounded-xl border border-border bg-card p-5 sm:p-6">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/5 text-primary"><Icon className="size-5" aria-hidden="true" /></div>
                <div>
                  <p className="text-xs font-semibold tracking-widest text-primary">STEP {number}</p>
                  <h3 className="mt-2 text-lg font-semibold tracking-tight">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
                </div>
                {index < steps.length - 1 && <ArrowRight aria-hidden="true" className="absolute -right-3 top-1/2 z-10 hidden size-6 -translate-y-1/2 rounded-full border border-border bg-background p-1 text-muted-foreground md:block" />}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
