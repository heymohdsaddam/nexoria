import { Link } from "react-router";

import { BrandMark } from "@/components/common/brand-mark";
import { ModeToggle } from "@/components/ui/mode-toggle";

export default function AuthHeader() {
  return (
    <header className="relative z-10 flex min-h-16 items-center justify-between px-5 sm:px-8">
      <Link to="/" aria-label="Nexoria home" className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
        <BrandMark iconClassName="size-10" textClassName="text-2xl" />
      </Link>
      <ModeToggle />
    </header>
  );
}
