import {
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Clock3,
  FolderGit2,
  MessageSquarePlus,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";

import { LanguageBadge } from "@/components/dashboard/language-badge";
import { IndexStatusBadge } from "@/components/dashboard/repo-status";
import { NexoriaIcon } from "@/components/icons/nexoria-icon";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useRepository, useStartIndexing } from "@/hooks/use-repo";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const suggestedPrompts = [
  "Explain the repository architecture",
  "How does authentication work?",
  "Where should I start reading?",
];

export default function ChatPage() {
  const { repoId } = useParams();
  const repoQuery = useRepository(repoId);
  const indexMutation = useStartIndexing();
  const repo = repoQuery.data;

  const [sessions, setSessions] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [sessionsError, setSessionsError] = useState(null);
  const [activeSession, setActiveSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState(null);
  const [creatingSession, setCreatingSession] = useState(false);
  const [draft, setDraft] = useState("");

  const loadSessions = useCallback(async function loadSessions() {
    if (!repoId) return;
    setSessionsLoading(true);
    setSessionsError(null);
    try {
      const nextSessions = await api.listSessions(repoId);
      setSessions(Array.isArray(nextSessions) ? nextSessions : []);
    } catch (error) {
      setSessionsError(error instanceof Error ? error.message : "Could not load chats");
    } finally {
      setSessionsLoading(false);
    }
  }, [repoId]);

  useEffect(() => {
    // The first request is intentionally triggered when the repository route changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadSessions();
  }, [loadSessions]);

  async function openSession(session) {
    setActiveSession(session);
    setMessages([]);
    setMessagesError(null);
    setMessagesLoading(true);
    try {
      const result = await api.getMessages(session.id);
      const nextMessages = Array.isArray(result)
        ? result
        : Array.isArray(result?.messages)
          ? result.messages
          : [];
      setMessages(nextMessages);
    } catch (error) {
      setMessagesError(error instanceof Error ? error.message : "Could not load messages");
    } finally {
      setMessagesLoading(false);
    }
  }

  async function createSession() {
    if (!repoId || creatingSession) return;
    setCreatingSession(true);
    setSessionsError(null);
    try {
      const session = await api.createSession(repoId, repo?.name ? `${repo.name} chat` : "Repository chat");
      setSessions((current) => [session, ...current]);
      await openSession(session);
    } catch (error) {
      setSessionsError(error instanceof Error ? error.message : "Could not create chat");
    } finally {
      setCreatingSession(false);
    }
  }

  const isReady = repo?.indexStatus === "READY";
  const title = useMemo(() => repo?.fullName || repo?.name || "Repository chat", [repo]);

  if (repoQuery.isLoading) {
    return (
      <div className="grid h-full min-h-0 gap-3 p-3 md:grid-cols-[240px_minmax(0,1fr)] md:p-4">
        <Skeleton className="hidden rounded-xl md:block" />
        <Skeleton className="rounded-xl" />
      </div>
    );
  }

  if (repoQuery.isError) {
    return (
      <div className="flex h-full min-h-0 items-center justify-center overflow-y-auto p-6">
        <Empty className="max-w-md border">
          <EmptyHeader>
            <EmptyMedia variant="icon"><FolderGit2 /></EmptyMedia>
            <EmptyTitle>Couldn’t open repository</EmptyTitle>
            <EmptyDescription>{repoQuery.error.message}</EmptyDescription>
          </EmptyHeader>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => repoQuery.refetch()}>
              <RefreshCw /> Try again
            </Button>
            <Button variant="ghost" render={<Link to="/dashboard" />}>
              <ArrowLeft /> Back
            </Button>
          </div>
        </Empty>
      </div>
    );
  }

  return (
    <div className="grid h-full min-h-0 gap-3 p-2 md:grid-cols-[240px_minmax(0,1fr)] md:p-3">
      <aside className="nexoria-chat-sidebar surface-island hidden min-h-0 flex-col bg-sidebar p-3 md:flex">
        <div className="mb-3 flex items-center justify-between px-1">
          <div>
            <p className="text-sm font-semibold">Chats</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{repo?.name}</p>
          </div>
          <Button
            size="icon"
            variant="outline"
            onClick={() => void createSession()}
            disabled={!isReady || creatingSession}
            aria-label="Create a new chat"
          >
            <MessageSquarePlus />
          </Button>
        </div>

        <Button
          variant="default"
          className="w-full justify-start"
          onClick={() => void createSession()}
          disabled={!isReady || creatingSession}
        >
          <MessageSquarePlus data-icon="inline-start" />
          New chat
        </Button>

        <div className="mt-3 min-h-0 flex-1 overflow-y-auto">
          {sessionsLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-12 rounded-lg" />
              ))}
            </div>
          ) : sessionsError ? (
            <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3">
              <p className="text-xs text-destructive">{sessionsError}</p>
              <Button variant="link" size="sm" className="h-auto p-0" onClick={() => void loadSessions()}>
                Try again
              </Button>
            </div>
          ) : sessions.length === 0 ? (
            <div className="px-2 py-8 text-center">
              <Clock3 className="mx-auto size-5 text-muted-foreground" />
              <p className="mt-2 text-xs text-muted-foreground">No previous chats</p>
            </div>
          ) : (
            <nav className="space-y-1" aria-label="Repository chats">
              {sessions.map((session) => (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => void openSession(session)}
                  className={cn(
                    "focus-ring flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                    activeSession?.id === session.id
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/70",
                  )}
                >
                  <MessageSquarePlus className="size-4 shrink-0" />
                  <span className="truncate">{session.title || "Repository chat"}</span>
                </button>
              ))}
            </nav>
          )}
        </div>
      </aside>

      <section className="surface-island flex min-w-0 flex-col overflow-hidden">
        <header className="flex min-h-16 items-center justify-between gap-3 border-b border-border px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <LanguageBadge language={repo?.language} showLabel={false} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{title}</p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {repo?.chunkCount ? `${repo.chunkCount.toLocaleString()} indexed chunks` : "Repository workspace"}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button
              size="icon"
              variant="outline"
              className="md:hidden"
              onClick={() => void createSession()}
              disabled={!isReady || creatingSession}
              aria-label="Create a new chat"
            >
              <MessageSquarePlus />
            </Button>
            <IndexStatusBadge status={repo?.indexStatus} />
          </div>
        </header>

        {!isReady ? (
          <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto p-5">
            <div className="max-w-md text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-xl border border-border bg-muted text-primary">
                <Sparkles className="size-5" />
              </div>
              <h1 className="mt-5 text-xl font-semibold">
                {repo?.indexStatus === "INDEXING" ? "Indexing repository…" : "Repository is not ready"}
              </h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Indexing must finish before Nexoria can answer questions about this codebase.
              </p>
              {(repo?.indexStatus === "PENDING" || repo?.indexStatus === "FAILED") && (
                <Button className="mt-5" onClick={() => indexMutation.mutate(repoId)}>
                  <Sparkles /> {repo?.indexStatus === "FAILED" ? "Retry indexing" : "Start indexing"}
                </Button>
              )}
            </div>
          </div>
        ) : !activeSession ? (
          <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto p-5 sm:p-8">
            <div className="w-full max-w-2xl">
              <NexoriaIcon className="size-11 rounded-xl" />
              <h1 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">
                What do you want to understand?
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                Ask about architecture, implementation details, or specific files in {repo?.name}.
              </p>
              <div className="mt-7 grid gap-2 sm:grid-cols-3">
                {suggestedPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => setDraft(prompt)}
                    className="focus-ring min-h-20 rounded-xl border border-border bg-card p-3 text-left text-sm text-muted-foreground transition-colors hover:border-primary/30 hover:bg-muted hover:text-foreground"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
              <div className="mt-5 flex flex-col gap-2 rounded-xl border border-border bg-surface-recessed p-2 sm:flex-row">
                <Textarea
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Ask about this repository…"
                  className="min-h-11 flex-1 resize-none border-0 bg-transparent px-3 py-2 shadow-none focus-visible:ring-0"
                  aria-label="Chat message"
                  disabled
                />
                <Button
                  size="icon"
                  className="self-end"
                  disabled
                  aria-label="Send message"
                >
                  <ArrowUp />
                </Button>
              </div>
              <p className="mt-3 text-center text-xs text-muted-foreground">
                Message generation is not available in the current API.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6">
              {messagesLoading ? (
                <div className="mx-auto max-w-3xl space-y-4">
                  <Skeleton className="ml-auto h-16 w-2/3 rounded-xl" />
                  <Skeleton className="h-24 w-3/4 rounded-xl" />
                </div>
              ) : messagesError ? (
                <Empty className="mx-auto max-w-md border border-dashed">
                  <EmptyHeader>
                    <EmptyTitle>Couldn’t load messages</EmptyTitle>
                    <EmptyDescription>{messagesError}</EmptyDescription>
                  </EmptyHeader>
                  <Button variant="outline" onClick={() => openSession(activeSession)}>
                    <RefreshCw /> Try again
                  </Button>
                </Empty>
              ) : messages.length === 0 ? (
                <div className="mx-auto flex max-w-3xl flex-col items-center py-12 text-center">
                  <CheckCircle2 className="size-6 text-success" />
                  <p className="mt-3 font-medium">Chat ready</p>
                  <p className="mt-1 text-sm text-muted-foreground">This chat has no messages yet.</p>
                </div>
              ) : (
                <div className="mx-auto max-w-3xl space-y-6">
                  {messages.map((message) => (
                    <div
                      key={message.id || `${message.role}-${message.createdAt}`}
                      className={cn(
                        "flex gap-3",
                        message.role === "USER" ? "justify-end" : "justify-start",
                      )}
                    >
                      {message.role !== "USER" && <NexoriaIcon className="size-8 shrink-0 rounded-lg" />}
                      <div
                        className={cn(
                          "max-w-[82%] rounded-xl border px-4 py-3 text-sm leading-6",
                          message.role === "USER"
                            ? "border-primary/20 bg-primary/10"
                            : "border-border bg-card",
                        )}
                      >
                        {message.content}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="border-t border-border p-3 sm:p-4">
              <div className="mx-auto flex max-w-3xl flex-col gap-2 rounded-xl border border-border bg-surface-recessed p-2 sm:flex-row">
                <Textarea
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Ask a follow-up…"
                  className="min-h-11 flex-1 resize-none border-0 bg-transparent px-3 py-2 shadow-none focus-visible:ring-0"
                  aria-label="Chat message"
                  disabled
                />
                <Button size="icon" className="self-end" disabled aria-label="Send message">
                  <ArrowUp />
                </Button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
