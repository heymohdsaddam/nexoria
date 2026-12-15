import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Menu, X } from "lucide-react";

import { BrandMark } from "@/components/common/brand-mark";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { Button, buttonVariants } from "@/components/ui/button";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <nav className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-5 px-5 sm:px-8 lg:px-10" aria-label="Main navigation">
        <Link to="/" aria-label="Nexoria home" onClick={closeMenu}>
          <BrandMark />
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <a href="#features" className="text-sm font-medium text-muted-foreground transition-colors motion-reduce:transition-none hover:text-foreground">Features</a>
          <a href="#how-it-works" className="text-sm font-medium text-muted-foreground transition-colors motion-reduce:transition-none hover:text-foreground">How it works</a>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Link to="/login" className={buttonVariants({ variant: "ghost", size: "default" })}>
            Sign in
          </Link>
          <ModeToggle />
          <Link to="/login" className={buttonVariants({ size: "default", className: "gap-2 px-4" })}>
            Get started <ArrowRight aria-hidden="true" />
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ModeToggle />
          <Button
            variant="outline"
            size="icon"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>
      </nav>
      {menuOpen && (
        <div id="mobile-navigation" className="border-t border-border/70 bg-background px-5 py-4 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            <a href="#features" onClick={closeMenu} className="rounded-lg px-3 py-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground">Features</a>
            <a href="#how-it-works" onClick={closeMenu} className="rounded-lg px-3 py-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground">How it works</a>
            <Link to="/login" onClick={closeMenu} className="rounded-lg px-3 py-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground">Sign in</Link>
            <Link to="/login" onClick={closeMenu} className={buttonVariants({ className: "mt-2 w-full" })}>Get started <ArrowRight aria-hidden="true" /></Link>
          </div>
        </div>
      )}
    </header>
  );
}
