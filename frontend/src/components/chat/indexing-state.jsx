import { AlertCircle, LoaderCircle, RefreshCw, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Progress, ProgressIndicator, ProgressTrack, ProgressValue } from "@/components/ui/progress";
import { getRepoProgress } from "@/hooks/use-repo";

export function IndexingState({ repository, onRetry, retrying }) {
  const status = repository?.indexStatus;
  if (status === "READY") return null;

  const indexing = status === "INDEXING";
  const failed = status === "FAILED";
  const progress = getRepoProgress(repository);
  const hasTotal = Number(repository?.filesTotal) > 0;

  return (
    <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto p-5">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-xl border border-border bg-muted text-primary">
          {failed ? <AlertCircle className="size-5 text-destructive" /> : <Sparkles className="size-5" />}
        </div>
        <h1 className="mt-5 text-xl font-semibold">
          {failed ? "Indexing failed" : indexing ? "Indexing repository…" : "Repository waiting to be indexed"}
        </h1>

        {indexing && (
          <div className="mt-5">
            {hasTotal ? (
              <Progress value={progress} className="w-full">
                <ProgressTrack><ProgressIndicator /></ProgressTrack>
                <ProgressValue>{progress}%</ProgressValue>
              </Progress>
            ) : (
              <div className="relative h-3 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full w-1/3 animate-pulse rounded-full bg-primary" />
              </div>
            )}
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-muted-foreground">
              <span><strong className="block text-sm text-foreground">{repository?.filesProcessed ?? 0}</strong>Processed</span>
              <span><strong className="block text-sm text-foreground">{hasTotal ? repository.filesTotal : "—"}</strong>Total files</span>
              <span><strong className="block text-sm text-foreground">{repository?.chunkCount ?? 0}</strong>Chunks</span>
            </div>
          </div>
        )}

        {failed && (
          <p className="mt-3 text-sm leading-6 text-destructive">
            {repository?.errorMessage || "The repository could not be indexed."}
          </p>
        )}

        {!indexing && (
          <Button className="mt-5" onClick={onRetry} disabled={retrying}>
            {retrying ? <LoaderCircle className="animate-spin" /> : <RefreshCw />}
            {failed ? "Retry indexing" : "Start indexing"}
          </Button>
        )}
      </div>
    </div>
  );
}
