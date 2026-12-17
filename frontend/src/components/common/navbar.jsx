import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, LayoutDashboard, Menu, X } from "lucide-react";

import { BrandMark } from "@/components/common/brand-mark";
import UserProfileMenu from "@/components/common/user-profile-menu";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/use-auth";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { data: user, isPending, isError, refetch } = useCurrentUser();

  const closeMenu = () => setMenuOpen(false);
  const authControls = isPending ? (
    <div className="flex items-center gap-3" role="status" aria-label="Checking authentication status">
      <Skeleton className="h-9 w-20" />
      <Skeleton className="size-9 rounded-full" />
      <Skeleton className="h-9 w-24" />
    </div>
  ) : user ? (
    <div className="flex items-center gap-3">
      <Link to="/dashboard" className={buttonVariants({ variant: "outline", size: "default" })}>
        <LayoutDashboard aria-hidden="true" />
        Dashboard
      </Link>
      <UserProfileMenu user={user} />
    </div>
  ) : isError ? (
    <div className="flex items-center gap-2">
      <span role="alert" className="text-xs text-muted-foreground">Session check failed</span>
      <Button variant="outline" size="sm" onClick={() => refetch()}>
        Retry
      </Button>
    </div>
  ) : (
    <>
      <Link to="/login" className={buttonVariants({ variant: "ghost", size: "default" })}>
        Sign in
      </Link>
      <Link to="/login" className={buttonVariants({ size: "default", className: "gap-2 px-4" })}>
        Get started <ArrowRight aria-hidden="true" />
      </Link>
    </>
  );

  return (
    <header className="sticky top-2 z-50 px-2 sm:px-4">
      <div className="surface-island mx-auto max-w-7xl overflow-hidden">
        <nav className="flex min-h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
          <Link to="/" aria-label="Nexoria home" onClick={closeMenu}>
            <BrandMark />
          </Link>

          <div className="hidden items-center gap-2 md:flex">
            <a href="#features" className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors motion-reduce:transition-none hover:bg-muted hover:text-foreground">Features</a>
            <a href="#how-it-works" className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors motion-reduce:transition-none hover:bg-muted hover:text-foreground">How it works</a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <ModeToggle />
            {authControls}
          </div>

          <div className="flex items-center gap-1.5 md:hidden">
            <ModeToggle />
            {isPending ? (
              <Skeleton className="size-9 rounded-full" role="status" aria-label="Checking authentication status" />
            ) : user ? (
              <UserProfileMenu user={user} />
            ) : isError ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => refetch()}
                aria-label="Retry session check"
              >
                Retry
              </Button>
            ) : null}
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
          <div id="mobile-navigation" className="border-t border-border/80 bg-background px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              <a href="#features" onClick={closeMenu} className="rounded-full px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">Features</a>
              <a href="#how-it-works" onClick={closeMenu} className="rounded-full px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">How it works</a>
              {user ? (
                <Link
                  to="/dashboard"
                  onClick={closeMenu}
                  className="flex items-center gap-2 rounded-full px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <LayoutDashboard className="size-4" aria-hidden="true" />
                  Dashboard
                </Link>
              ) : !isPending && !isError ? (
                <>
                  <Link to="/login" onClick={closeMenu} className="rounded-full px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">Sign in</Link>
                  <Link to="/login" onClick={closeMenu} className={buttonVariants({ className: "mt-2 w-full" })}>Get started <ArrowRight aria-hidden="true" /></Link>
                </>
              ) : isError ? (
                <p role="alert" className="px-3 py-2.5 text-sm text-muted-foreground">
                  Unable to verify your session. Use Retry above.
                </p>
              ) : (
                <Skeleton className="mx-3 my-3 h-9" role="status" aria-label="Checking authentication status" />
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
