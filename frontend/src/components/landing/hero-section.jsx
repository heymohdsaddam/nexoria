import { ArrowRight, Check, Code2, Sparkles } from "lucide-react";
import { GithubLogoIcon } from "@phosphor-icons/react";

import GithubLoginButton from "@/components/auth/github-login-button";
import ProductPreview from "@/components/landing/product-preview";
import { buttonVariants } from "@/components/ui/button";

const capabilities = [
  { label: "GitHub integration", icon: GithubLogoIcon },
  { label: "Context-aware AI", icon: Sparkles },
  { label: "Source citations", icon: Code2 },
];

export default function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden border-b border-border/60">
      <div aria-hidden="true" className="theme-hero-background pointer-events-none absolute inset-0 -z-10" />
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 lg:px-10 lg:py-24">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-medium text-foreground/80">
            <span className="flex size-5 items-center justify-center rounded-full bg-primary/10 text-primary"><Sparkles className="size-3" aria-hidden="true" /></span>
            AI-powered repository intelligence
          </div>
          <h1 className="text-[clamp(2.5rem,6vw,3.75rem)] font-semibold leading-[1.06] tracking-[-0.055em]">
            Understand any <span className="text-primary">codebase.</span>
            {" "}Build with <span className="text-primary">confidence.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Connect your GitHub repositories, explore complex codebases, and get context-aware AI answers backed by real source code.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <GithubLoginButton className="w-full gap-2.5 px-5 sm:w-auto" />
            <a href="#how-it-works" className={buttonVariants({ variant: "outline", size: "lg", className: "gap-2 border-border/80 px-5" })}>
              How it works <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-3" aria-label="Product capabilities">
            {capabilities.map(({ label, icon: Icon }) => (
              <li key={label} className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <span className="flex size-5 items-center justify-center rounded-full bg-success/10 text-success"><Check className="size-3" aria-hidden="true" /></span>
                <Icon className="hidden size-3.5 sm:block" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>
        <ProductPreview />
      </div>
    </section>
  );
}
