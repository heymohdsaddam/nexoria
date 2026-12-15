import { Outlet } from "react-router";

import AuthHeader from "@/components/auth/auth-header";

export default function AuthLayout() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-background text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_43%,color-mix(in_oklch,var(--brand-indigo)_10%,transparent),transparent_58%)] dark:bg-[radial-gradient(ellipse_at_50%_43%,color-mix(in_oklch,var(--brand-indigo)_12%,transparent),transparent_58%)]"
      />
      <AuthHeader />
      <main className="relative flex flex-1 flex-col">
        <Outlet />
      </main>
      <footer className="relative px-6 pb-5 pt-3 text-center text-xs text-muted-foreground">
        © Nexoria · Built for developers.
      </footer>
    </div>
  );
}
