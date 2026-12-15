import { Link } from "react-router";
import { GithubLogoIcon } from "@phosphor-icons/react";

import { BrandMark } from "@/components/common/brand-mark";

const projectUrl = "https://github.com/heymohdsaddam/nexoria";

export default function Footer() {
  return (
    <footer className="border-t border-border/70">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 sm:px-8 md:grid-cols-[1fr_auto] md:items-end lg:px-10">
        <div>
          <Link to="/" aria-label="Nexoria home" className="inline-flex"><BrandMark iconClassName="size-9" textClassName="text-xl" /></Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">AI-powered repository intelligence to help developers understand and explore their codebases.</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <a href="#features" className="text-muted-foreground transition-colors motion-reduce:transition-none hover:text-foreground">Features</a>
          <a href="#how-it-works" className="text-muted-foreground transition-colors motion-reduce:transition-none hover:text-foreground">How it works</a>
          <Link to="/login" className="text-muted-foreground transition-colors motion-reduce:transition-none hover:text-foreground">Sign in</Link>
          <a href={projectUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-muted-foreground transition-colors motion-reduce:transition-none hover:text-foreground">
            <GithubLogoIcon className="size-4" aria-hidden="true" /> GitHub
          </a>
        </div>
        <p className="border-t border-border/70 pt-5 text-xs text-muted-foreground md:col-span-2">© {new Date().getFullYear()} Nexoria. All rights reserved.</p>
      </div>
    </footer>
  );
}
