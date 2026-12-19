import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FolderGit2,
  MessageSquareCode,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router";

import { RepoCard } from "@/components/dashboard/repo-card";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useRepos } from "@/hooks/use-repo";

const REPOSITORY_LIMIT = 3;

function getRepoVisibility(index) {
  if (index >= 2) return "hidden xl:block";
  if (index >= 1) return "hidden sm:block";
  return "";
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  iconClassName = "bg-muted text-muted-foreground",
}) {
  return (
    <Card
      size="sm"
      className="min-w-0 gap-5 py-4 px-2 pb-2.5 transition-colors duration-200 motion-reduce:transition-none"
    >
      <CardHeader className="gap-0 px-4 py-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <CardDescription className="text-sm font-medium leading-tight">
              {label}
            </CardDescription>

            <CardTitle className="mt-1 text-2xl font-semibold leading-none tracking-tight tabular-nums">
              {value}
            </CardTitle>
          </div>

          <div
            className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${iconClassName}`}
          >
            <Icon
              className="size-4.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
        </div>
      </CardHeader>

      {hint && (
        <CardContent className="px-4 py-0 text-xs leading-normal text-muted-foreground">
          {hint}
        </CardContent>
      )}
    </Card>
  );
}

function StatCardSkeleton() {
  return (
    <Card size="sm" className="min-w-0 gap-1.5 pt-3 pb-2.5">
      <CardHeader className="gap-0 px-4 py-0">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <Skeleton className="h-4 w-24 rounded-md" />
            <Skeleton className="h-6 w-16 rounded-md" />
          </div>

          <Skeleton className="size-9 rounded-lg" />
        </div>
      </CardHeader>

      <CardContent className="px-4 py-0">
        <Skeleton className="h-3 w-32 rounded-md" />
      </CardContent>
    </Card>
  );
}

function WorkspaceStatus({ statuses, readiness, isLoading }) {
  return (
    <Card className="flex min-w-0 flex-col gap-2.5 py-3">
      <CardHeader className="gap-0.5 px-4 py-0">
        <CardTitle className="font-heading text-base font-semibold tracking-tight">
          Workspace status
        </CardTitle>

        <CardDescription className="text-xs leading-normal">
          Indexing activity across your connected repositories.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-2.5 px-4 py-0">
        {isLoading ? (
          <>
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <Skeleton className="h-4 w-32 rounded-md" />
                <Skeleton className="h-4 w-10 rounded-md" />
              </div>

              <Skeleton className="h-1.5 w-full rounded-full" />
            </div>

            <div className="space-y-1.5">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-5 w-full rounded-md" />
              ))}
            </div>
          </>
        ) : (
          <>
            {/* Workspace readiness */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-muted-foreground">
                  Workspace readiness
                </span>

                <span className="text-sm font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {readiness}%
                </span>
              </div>

              <div
                role="progressbar"
                aria-label="Workspace readiness"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={readiness}
                className="h-1.5 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className="h-full rounded-full bg-emerald-500 transition-[width] duration-500 ease-out motion-reduce:transition-none"
                  style={{ width: `${readiness}%` }}
                />
              </div>
            </div>

            <div className="border-t border-border/70" />

            {/* Repository status indicators */}
            <div className="flex flex-col gap-1.5">
              {statuses.map((status) => (
                <div
                  key={status.label}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`size-2 shrink-0 rounded-full ${status.dot}`}
                    />

                    <span className="text-sm text-muted-foreground">
                      {status.label}
                    </span>
                  </div>

                  <Badge
                    variant={status.variant}
                    className="min-h-5 min-w-7 justify-center px-1.5 py-0 text-xs tabular-nums"
                  >
                    {status.value}
                  </Badge>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function EmptyRepositories() {
  return (
    <Card className="gap-0 py-0">
      <CardContent className="flex flex-col items-center justify-center px-6 py-5 text-center">
        <div className="mb-2 flex size-10 items-center justify-center rounded-xl border border-border bg-muted/50">
          <FolderGit2
            className="size-5 text-muted-foreground"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </div>

        <h3 className="font-heading text-base font-semibold tracking-tight">
          No repositories yet
        </h3>

        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Sync your GitHub repositories to start indexing and chatting with your
          code.
        </p>

        <Link
          to="/dashboard"
          className="mt-3 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
        >
          Go to repositories
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </CardContent>
    </Card>
  );
}

function DashboardError({ onRetry, isFetching }) {
  return (
    <Card className="gap-0 py-0">
      <CardContent className="flex flex-col items-center justify-center px-6 py-6 text-center">
        <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
          <AlertCircle
            className="size-5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </div>

        <h2 className="font-heading text-base font-semibold tracking-tight">
          Unable to load repositories
        </h2>

        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Something went wrong while fetching your workspace data. Please try
          again.
        </p>

        <button
          type="button"
          onClick={onRetry}
          disabled={isFetching}
          className="mt-3 inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
        >
          <RefreshCw
            className={`size-4 ${isFetching ? "motion-safe:animate-spin" : ""}`}
            aria-hidden="true"
          />

          {isFetching ? "Retrying..." : "Try again"}
        </button>
      </CardContent>
    </Card>
  );
}

export function OverviewDashboard() {
  const reposQuery = useRepos();
  const repos = reposQuery.data ?? [];
  const isLoading = reposQuery.isLoading;
  const hasError = reposQuery.isError && reposQuery.data == null;

  // Calculate all statistics in a single pass.
  const summary = repos.reduce(
    (result, repo) => {
      result.totalChunks += repo.chunkCount ?? 0;

      switch (repo.indexStatus) {
        case "READY":
          result.readyCount++;
          break;

        case "INDEXING":
          result.indexingCount++;
          break;

        case "PENDING":
          result.pendingCount++;
          break;

        case "FAILED":
          result.failedCount++;
          break;

        default:
          break;
      }

      return result;
    },
    {
      readyCount: 0,
      indexingCount: 0,
      pendingCount: 0,
      failedCount: 0,
      totalChunks: 0,
    },
  );

  const { readyCount, indexingCount, pendingCount, failedCount, totalChunks } =
    summary;

  const readiness =
    repos.length > 0 ? Math.round((readyCount / repos.length) * 100) : 0;

  // Preserve the original array and show only three recent repos.
  const recentRepos = [...repos]
    .sort((a, b) => {
      const aTime = Date.parse(a.indexedAt ?? "") || 0;
      const bTime = Date.parse(b.indexedAt ?? "") || 0;

      return bTime - aTime;
    })
    .slice(0, REPOSITORY_LIMIT);

  const stats = [
    {
      label: "Repositories",
      value: repos.length.toLocaleString(),
      hint: "Connected from GitHub",
      icon: FolderGit2,
      iconClassName: "bg-muted text-muted-foreground",
    },
    {
      label: "Ready to chat",
      value: readyCount.toLocaleString(),
      hint: `${indexingCount} currently indexing`,
      icon: CheckCircle2,
      iconClassName: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Indexed chunks",
      value: totalChunks.toLocaleString(),
      hint: "Searchable code segments",
      icon: MessageSquareCode,
      iconClassName: "bg-primary/10 text-primary",
    },
    {
      label: "Needs attention",
      value: failedCount.toLocaleString(),
      hint:
        failedCount > 0
          ? "Review failed indexing jobs"
          : repos.length > 0
            ? "No failed indexing jobs"
            : "No repositories connected",
      icon: failedCount > 0 ? AlertCircle : CheckCircle2,
      iconClassName:
        failedCount > 0
          ? "bg-destructive/10 text-destructive"
          : "bg-muted text-muted-foreground",
    },
  ];

  const statuses = [
    {
      label: "Ready",
      value: readyCount,
      variant: "success",
      dot: "bg-emerald-500",
    },
    {
      label: "Indexing",
      value: indexingCount,
      variant: "info",
      dot: "bg-blue-500",
    },
    {
      label: "Pending",
      value: pendingCount,
      variant: "secondary",
      dot: "bg-muted-foreground",
    },
    {
      label: "Failed",
      value: failedCount,
      variant: failedCount > 0 ? "destructive" : "secondary",
      dot: failedCount > 0 ? "bg-destructive" : "bg-muted-foreground",
    },
  ];

  return (
    <div
      className="flex h-full min-h-0 min-w-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-4 pt-3 pb-4 scrollbar-gutter:stable md:gap-8 md:px-10 md:pt-10 lg:pb-[5dvh]"
      aria-busy={isLoading}
    >
      {/* Desktop bottom padding reserves 5% of the viewport height. */}
      {/* Dashboard header */}
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
            Workspace
          </p>

          <h1 className="mt-0.5 font-heading text-2xl font-semibold leading-tight tracking-tight">
            Overview
          </h1>

          <p className="mt-0.5 text-sm leading-normal text-muted-foreground">
            Monitor your repositories and indexing activity.
          </p>
        </div>

        {isLoading ? (
          <Skeleton className="h-6 w-28 rounded-full" />
        ) : !hasError ? (
          <Badge
            variant="secondary"
            className="shrink-0 px-2.5 py-1 font-medium tabular-nums"
          >
            {repos.length} {repos.length === 1 ? "repository" : "repositories"}
          </Badge>
        ) : null}
      </header>

      {hasError ? (
        <DashboardError
          onRetry={() => reposQuery.refetch()}
          isFetching={reposQuery.isFetching}
        />
      ) : (
        <>
          {/* Statistics and workspace status */}
          <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
            {/* Statistics: approximately 64% width */}
            <section
              aria-label="Repository statistics"
              className="grid min-w-0 auto-rows-min content-start grid-cols-1 gap-2 sm:grid-cols-2"
            >
              {isLoading
                ? Array.from({ length: 4 }).map((_, index) => (
                    <StatCardSkeleton key={index} />
                  ))
                : stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
            </section>

            {/* Workspace status: approximately 36% width */}
            <WorkspaceStatus
              statuses={statuses}
              readiness={readiness}
              isLoading={isLoading}
            />
          </div>

          {/* Recent repositories: maximum one row */}
          <section
            aria-labelledby="recent-repositories-heading"
            className="min-w-0 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2
                  id="recent-repositories-heading"
                  className="font-heading text-base font-semibold tracking-tight"
                >
                  Recent repositories
                </h2>

                <p className="mt-0.5 text-sm leading-normal text-muted-foreground">
                  Jump back into your recently indexed repositories.
                </p>
              </div>

              <Link
                to="/dashboard"
                className="group inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-primary transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                View all
                <ArrowRight
                  className="size-3.5 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </Link>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({
                  length: REPOSITORY_LIMIT,
                }).map((_, index) => (
                  <Skeleton
                    key={index}
                    className={`h-40 rounded-xl ${getRepoVisibility(index)}`}
                  />
                ))}
              </div>
            ) : recentRepos.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {recentRepos.map((repo, index) => (
                  <div
                    key={repo.id}
                    className={`min-w-0 ${getRepoVisibility(index)}`}
                  >
                    <RepoCard repo={repo} />
                  </div>
                ))}
              </div>
            ) : (
              <EmptyRepositories />
            )}
          </section>
        </>
      )}
    </div>
  );
}
