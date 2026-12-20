import { formatDistanceToNow } from "date-fns";
import { Ellipsis, LockKeyhole, MessageSquarePlus, RefreshCw, Trash2 } from "lucide-react";
import { useState } from "react";

import { IndexStatusBadge } from "@/components/dashboard/repo-status";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

export function ChatSidebar({
  repository,
  sessions,
  activeSession,
  loading,
  error,
  creating,
  onCreate,
  onSelect,
  onRetry,
  onReindex,
  onDelete,
  reindexing,
  className,
}) {
  const canChat = repository?.indexStatus === "READY";
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function confirmDelete() {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    try {
      await onDelete?.(pendingDelete);
      setPendingDelete(null);
    } catch {
      // The mutation hook owns the error notification.
    } finally {
      setDeleting(false);
    }
  }

  return (
    <aside className={cn("flex min-h-0 min-w-0 flex-col bg-sidebar p-3", className)}>
      <div className="shrink-0">
        <div className="mb-3 flex items-start justify-between gap-2 px-1">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{repository?.name || "Repository"}</p>
            <div className="mt-1 flex items-center gap-1.5">
              <IndexStatusBadge status={repository?.indexStatus} />
              {repository?.isPrivate && (
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground" title="Private repository">
                  <LockKeyhole className="size-3" /> Private
                </span>
              )}
            </div>
          </div>
          <Button
            size="icon"
            variant="outline"
            onClick={onReindex}
            disabled={!repository || reindexing}
            aria-label="Re-index repository"
          >
            <RefreshCw className={cn("size-4", reindexing && "animate-spin")} />
          </Button>
        </div>

        <Button
          variant="default"
          className="w-full justify-start"
          onClick={onCreate}
          disabled={!canChat || creating}
        >
          <MessageSquarePlus data-icon="inline-start" />
          {creating ? "Creating chat…" : "New chat"}
        </Button>
      </div>

      <div className="mt-3 min-h-0 flex-1 overflow-y-auto pr-1">
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-14 rounded-lg" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3">
            <p className="text-xs text-destructive">{error}</p>
            <Button variant="link" size="sm" className="h-auto p-0" onClick={onRetry}>
              Try again
            </Button>
          </div>
        ) : sessions.length === 0 ? (
          <div className="px-2 py-8 text-center text-xs text-muted-foreground">No previous chats</div>
        ) : (
          <nav className="space-y-1" aria-label="Repository chats">
            {sessions.map((session) => {
              let timestamp = "";
              if (session.createdAt) {
                try {
                  timestamp = formatDistanceToNow(new Date(session.createdAt), { addSuffix: true });
                } catch {
                  timestamp = "";
                }
              }
              return (
                <div
                  key={session.id}
                  className="group relative"
                >
                  <button
                    type="button"
                    onClick={() => onSelect(session)}
                    className={cn(
                      "focus-ring flex w-full min-w-0 flex-col rounded-lg px-3 py-2 pr-10 text-left transition-colors",
                      activeSession?.id === session.id
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground hover:bg-sidebar-accent/70",
                    )}
                  >
                    <span className="w-full truncate text-sm font-medium">{session.title || "Repository chat"}</span>
                    {timestamp && <span className="mt-0.5 text-[11px] text-muted-foreground">{timestamp}</span>}
                  </button>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          size="icon"
                          variant="ghost"
                          className={cn(
                            "absolute top-1/2 right-1 size-8 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100",
                            activeSession?.id === session.id && "opacity-100",
                          )}
                          aria-label={`Actions for ${session.title || "chat"}`}
                        />
                      }
                    >
                      <Ellipsis className="size-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" sideOffset={6}>
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={(event) => {
                          event.preventDefault();
                          setPendingDelete(session);
                        }}
                      >
                        <Trash2 />
                        Delete chat
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              );
            })}
          </nav>
        )}
      </div>

      <AlertDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open && !deleting) setPendingDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete conversation?</AlertDialogTitle>
            <AlertDialogDescription>
              This conversation and all its messages will be permanently deleted.
              This action cannot be undone.
              {pendingDelete?.title ? ` Conversation: ${pendingDelete.title}` : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleting}
              onClick={(event) => {
                event.preventDefault();
                void confirmDelete();
              }}
            >
              {deleting ? "Deleting…" : "Delete chat"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </aside>
  );
}
