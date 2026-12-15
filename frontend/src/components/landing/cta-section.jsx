import { ArrowRight } from "lucide-react";

import GithubLoginButton from "@/components/auth/github-login-button";
import { BrandMark } from "@/components/common/brand-mark";

export default function CtaSection() {
  return (
    <section className="px-5 pb-20 sm:px-8 sm:pb-24 lg:px-10">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-primary/20 bg-muted/35 px-6 py-12 text-center sm:px-12 sm:py-16">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_110%,color-mix(in_oklch,var(--brand-indigo)_17%,transparent),transparent_58%)]" />
        <div className="relative mx-auto flex max-w-2xl flex-col items-center">
          <BrandMark iconClassName="size-10" textClassName="text-xl" />
          <h2 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">Your codebase has answers. Start exploring.</h2>
          <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">Connect a GitHub repository and start making sense of the code you work with.</p>
          <GithubLoginButton className="mt-7 w-full gap-2.5 px-5 sm:w-auto" />
          <a href="#features" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors motion-reduce:transition-none hover:text-foreground">Explore features <ArrowRight className="size-3.5" aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}
