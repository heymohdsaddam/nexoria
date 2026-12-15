import { Link } from "react-router";

import { buttonVariants } from "@/components/ui/button";

export default function DashboardPage() {
  return (
    <section className="mx-auto max-w-5xl space-y-4 p-6 py-10 md:p-10">
      <p className="text-sm font-medium text-primary">Workspace</p>
      <h1 className="text-3xl font-semibold tracking-tight">Welcome to Nexoria</h1>
      <p className="max-w-2xl text-muted-foreground">
        Your GitHub session is connected. Repository indexing and workspace
        insights can be added here when those modules are ready.
      </p>
      <Link
        to="/dashboard/overview"
        className={buttonVariants({ variant: "outline" })}
      >
        Open overview
      </Link>
    </section>
  );
}
