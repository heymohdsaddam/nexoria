import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <section className="flex flex-1 items-center justify-center px-5 py-16">
      <div className="surface-island max-w-md px-6 py-10 text-center sm:px-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">404</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">This page is out of reach.</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          The link may be outdated or the page may have moved.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          Return home
        </Link>
      </div>
    </section>
  );
}
