import {
  ArrowRight,
  ExternalLink,
  GitBranch,
  Lock,
  MessageSquare,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useNavigate } from "react-router";

import { IndexErrorAlert } from "@/components/dashboard/index-error-alert";
import { LanguageBadge } from "@/components/dashboard/language-badge";
import { IndexStatusBadge } from "@/components/dashboard/repo-status";
import { LanguageIcon } from "@/components/icons/language-icon";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  getRepoProgress,
  useResetIndexing,
  useStartIndexing,
} from "@/hooks/use-repo";
import { cn } from "@/lib/utils";
import { useState } from "react";

export function RepoCard({ repo }) {
  const navigate = useNavigate();
  const indexMutation = useStartIndexing();
  const resetMutation = useResetIndexing();
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const isIndexing = repo.indexStatus === "INDEXING" || indexMutation.isPending;
  const isFailed = repo.indexStatus === "FAILED";
  const isResetting = resetMutation.isPending;
  const progress = getRepoProgress(repo);

  function openChat() {
    navigate(`/chat/${repo.id}`);
  }

  function handlePrimary() {
    if (repo.indexStatus === "READY") {
      openChat();
      return;
    }
    indexMutation.mutate(repo.id, {
      onSuccess: () => navigate(`/chat/${repo.id}`),
    });
  }

  return (
    <article
      className={cn(
        "group flex min-w-0 flex-col overflow-hidden rounded-lg border bg-card transition-colors duration-[180ms] hover:border-surface-border-strong hover:bg-surface-hover motion-reduce:transition-none",
        isFailed ? "border-destructive/30 bg-destructive/2" : "border-border",
      )}
    >
      <div className="p-4 pb-3">
        <div className="flex items-start justify-between gap-1.5">
          <div className="flex min-w-0 items-start gap-1.5">
            <LanguageBadge language={repo.language} showLabel={false} />
            <div className="min-w-0">
              <p className="truncate text-xs text-muted-foreground">
                {repo.owner}
              </p>
              <h3 className="truncate font-medium">{repo.name}</h3>
            </div>
          </div>
          <IndexStatusBadge status={repo.indexStatus} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 px-4 py-3">
        {!isFailed && (
          <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">
            {repo.description || "No description provided."}
          </p>
        )}
        {isFailed && repo.description && (
          <p className="line-clamp-1 text-sm text-muted-foreground">
            {repo.description}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {repo.isPrivate && (
            <span className="inline-flex items-center gap-1 rounded-full border border-border/70 px-2 py-0.5 text-xs text-muted-foreground">
              <Lock className="size-3" /> Private
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-full border border-border/70 px-2 py-0.5 text-xs text-muted-foreground">
            <GitBranch className="size-3" /> {repo.defaultBranch}
          </span>
          {repo.language && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 px-2 py-0.5 text-xs">
              <LanguageIcon
                language={repo.language}
                size="sm"
                className="size-5 rounded-md"
              />
              {repo.language}
            </span>
          )}
          {repo.chunkCount > 0 && (
            <span
              className={cn(
                "rounded-full border border-border/70 px-2 py-0.5 text-xs",
                isFailed
                  ? "border-destructive/20 text-destructive/80"
                  : "text-muted-foreground",
              )}
            >
              {repo.chunkCount.toLocaleString()} chunks
              {isFailed ? " indexed" : ""}
            </span>
          )}
        </div>

        {isIndexing && (
          <div className="space-y-2 rounded-lg border border-border bg-muted/30 p-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Indexing…</span>
              <span>
                {repo.filesProcessed}/{repo.filesTotal || "?"}
              </span>
            </div>
            <Progress value={progress || 8} />
          </div>
        )}
        {isFailed && repo.errorMessage && (
          <IndexErrorAlert message={repo.errorMessage} />
        )}
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 px-4 pb-4 pt-1">
        {repo.htmlUrl ? (
          <Button
            variant="ghost"
            size="sm"
            render={<a href={repo.htmlUrl} target="_blank" rel="noreferrer" />}
          >
            <ExternalLink data-icon="inline-start" /> GitHub
          </Button>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          {repo.indexStatus === "READY" && (
            <Button variant="secondary" size="sm" onClick={openChat}>
              <MessageSquare data-icon="inline-start" /> Chat
            </Button>
          )}
          {isFailed ? (
            <AlertDialog
              open={resetDialogOpen}
              onOpenChange={setResetDialogOpen}
            >
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isResetting}
                      onClick={() => setResetDialogOpen(true)}
                      aria-label={`Reset indexing for ${repo.fullName}`}
                    >
                      {isResetting ? (
                        <>
                          <Spinner data-icon="inline-start" /> Resetting
                        </>
                      ) : (
                        <>
                          <RotateCcw data-icon="inline-start" /> Reset
                        </>
                      )}
                    </Button>
                  }
                />
                <TooltipContent>
                  Clears the failed indexing state without starting indexing again.
                </TooltipContent>
              </Tooltip>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Reset repository indexing?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    This will clear the failed indexing state and remove any
                    incomplete embeddings. You can index this repository again
                    whenever you are ready. Your repository and chat history
                    will remain unchanged.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={isResetting}>
                    Cancel
                  </AlertDialogCancel>
                  <Button
                    disabled={isResetting}
                    onClick={() =>
                      resetMutation.mutate(repo.id, {
                        onSuccess: () => setResetDialogOpen(false),
                      })
                    }
                  >
                    {isResetting ? (
                      <>
                        <Spinner data-icon="inline-start" /> Resetting…
                      </>
                    ) : (
                      "Reset indexing"
                    )}
                  </Button>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ) : (
            <Button
              size="sm"
              disabled={isIndexing}
              onClick={handlePrimary}
            >
              {isIndexing ? (
                <>
                  <Spinner data-icon="inline-start" /> Indexing
                </>
              ) : repo.indexStatus === "READY" ? (
                <>
                  Open <ArrowRight data-icon="inline-end" />
                </>
              ) : (
                <>
                  <Sparkles data-icon="inline-start" /> Index
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
