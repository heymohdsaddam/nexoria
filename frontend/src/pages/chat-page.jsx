import { ArrowLeft, FolderGit2, Menu, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router";

import { ChatComposer } from "@/components/chat/chat-composer";
import { ChatEmptyState } from "@/components/chat/chat-empty-state";
import { ChatMessages } from "@/components/chat/chat-messages";
import { ChatSidebar } from "@/components/chat/chat-sidebar";
import { IndexingState } from "@/components/chat/indexing-state";
import { LanguageBadge } from "@/components/dashboard/language-badge";
import { IndexStatusBadge } from "@/components/dashboard/repo-status";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/use-auth";
import { useDeleteChatSession } from "@/hooks/use-chat";
import { useRepository, useResetIndexing, useStartIndexing } from "@/hooks/use-repo";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { useQueryClient } from "@tanstack/react-query";

/* eslint-disable react-hooks/set-state-in-effect */

function normalizeMessages(messages) {
  return (Array.isArray(messages) ? messages : []).map((message) => ({
    id: message.id ?? "",
    role: message.role ?? "USER",
    content: message.content ?? "",
    citations: Array.isArray(message.citations) ? message.citations : [],
    createdAt: message.createdAt ?? "",
  }));
}

function parseSseData(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

export default function ChatPage() {
  const { repoId } = useParams();
  const queryClient = useQueryClient();
  const repoQuery = useRepository(repoId);
  const indexMutation = useStartIndexing();
  const resetMutation = useResetIndexing();
  const deleteSessionMutation = useDeleteChatSession(repoId);
  const { data: user } = useCurrentUser();
  const repository = repoQuery.data;

  const [sessions, setSessions] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [sessionsError, setSessionsError] = useState(null);
  const [activeSession, setActiveSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState(null);
  const [creatingSession, setCreatingSession] = useState(false);
  const [draft, setDraft] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [firstTokenReceived, setFirstTokenReceived] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [mobileSessionsOpen, setMobileSessionsOpen] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [sessionsLoadedFor, setSessionsLoadedFor] = useState(null);

  const abortRef = useRef(null);
  const scrollerRef = useRef(null);
  const nearBottomRef = useRef(true);
  const activeSessionIdRef = useRef(null);
  const activeRepositoryIdRef = useRef(repoId);
  const creatingRef = useRef(false);
  const autoCreateRef = useRef("");

  const title = useMemo(
    () => repository?.fullName || repository?.name || "Repository chat",
    [repository],
  );

  const scrollToBottom = useCallback(() => {
    const scroller = scrollerRef.current;
    if (scroller) scroller.scrollTo({ top: scroller.scrollHeight, behavior: "smooth" });
  }, []);

  useEffect(() => {
    activeRepositoryIdRef.current = repoId;
    activeSessionIdRef.current = null;
    abortRef.current?.abort();
    abortRef.current = null;
    setSessions([]);
    setSessionsLoading(false);
    setSessionsError(null);
    setActiveSession(null);
    setMessages([]);
    setMessagesLoading(false);
    setMessagesError(null);
    setDraft("");
    setStreaming(false);
    setFirstTokenReceived(false);
    setSubmissionError("");
    setSessionsLoadedFor(null);
    creatingRef.current = false;
    autoCreateRef.current = "";
  }, [repoId, queryClient]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const loadSessions = useCallback(async () => {
    if (!repoId) return [];
    setSessionsLoading(true);
    setSessionsError(null);
    try {
      const nextSessions = await api.listSessions(repoId);
      if (activeRepositoryIdRef.current !== repoId) return [];
      const normalized = Array.isArray(nextSessions) ? nextSessions : [];
      setSessions(normalized);
      queryClient.setQueryData(
        queryKeys.chat.sessions(repoId),
        normalized,
      );
      setSessionsLoadedFor(repoId);
      return normalized;
    } catch (error) {
      if (activeRepositoryIdRef.current === repoId) {
        setSessionsError(error instanceof Error ? error.message : "Could not load chats");
      }
      return [];
    } finally {
      if (activeRepositoryIdRef.current === repoId) setSessionsLoading(false);
    }
  }, [repoId, queryClient]);

  const openSession = useCallback(async (session) => {
    if (!session?.id) return;
    abortRef.current?.abort();
    abortRef.current = null;
    activeSessionIdRef.current = session.id;
    setActiveSession(session);
    setMessages([]);
    setMessagesError(null);
    setMessagesLoading(true);
    setStreaming(false);
    setFirstTokenReceived(false);
    setSubmissionError("");
    setMobileSessionsOpen(false);
    try {
      const result = await api.getMessages(session.id);
      if (activeSessionIdRef.current !== session.id || activeRepositoryIdRef.current !== repoId) return;
      const nextMessages = normalizeMessages(
        Array.isArray(result) ? result : result?.messages,
      );
      setMessages(nextMessages);
      queryClient.setQueryData(
        queryKeys.chat.messages(session.id),
        nextMessages,
      );
    } catch (error) {
      if (activeSessionIdRef.current === session.id) {
        setMessagesError(error instanceof Error ? error.message : "Could not load messages");
      }
    } finally {
      if (activeSessionIdRef.current === session.id) setMessagesLoading(false);
    }
  }, [repoId, queryClient]);

  useEffect(() => {
    if (!repoId) return;
    let cancelled = false;
    void loadSessions().then((nextSessions) => {
      if (cancelled || activeRepositoryIdRef.current !== repoId) return;
      if (!activeSessionIdRef.current && nextSessions.length > 0) {
        void openSession(nextSessions[0]);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [repoId, loadSessions, openSession]);

  const createSession = useCallback(async () => {
    if (!repoId || repository?.indexStatus !== "READY" || creatingRef.current) return null;
    creatingRef.current = true;
    setCreatingSession(true);
    setSessionsError(null);
    try {
      const session = await api.createSession(
        repoId,
        repository?.name ? `${repository.name} chat` : "Repository chat",
      );
      if (activeRepositoryIdRef.current !== repoId) return null;
      setSessions((current) => [session, ...current.filter((item) => item.id !== session.id)]);
      await openSession(session);
      return session;
    } catch (error) {
      if (activeRepositoryIdRef.current === repoId) {
        setSessionsError(error instanceof Error ? error.message : "Could not create chat");
      }
      return null;
    } finally {
      creatingRef.current = false;
      if (activeRepositoryIdRef.current === repoId) setCreatingSession(false);
    }
  }, [repoId, repository, openSession]);

  useEffect(() => {
    if (repository?.indexStatus !== "READY" || sessionsLoading) return;
    if (sessionsLoadedFor !== repoId) return;
    if (sessions.length > 0) return;
    if (autoCreateRef.current === repoId) return;
    autoCreateRef.current = repoId;
    void createSession();
  }, [repository?.indexStatus, sessionsLoading, sessions.length, sessionsLoadedFor, repoId, createSession]);

  useEffect(() => {
    if (nearBottomRef.current) scrollToBottom();
  }, [messages, streaming, scrollToBottom]);

  async function sendMessage() {
    const content = draft.trim();
    if (!content || streaming || !activeSession?.id) return;
    const sessionId = activeSession.id;
    const userMessage = {
      id: `local-user-${Date.now()}`,
      role: "USER",
      content,
      citations: [],
      createdAt: new Date().toISOString(),
    };
    const streamMessage = {
      id: `stream-${sessionId}-${Date.now()}`,
      role: "ASSISTANT",
      content: "",
      citations: [],
      createdAt: new Date().toISOString(),
    };

    setDraft("");
    setSubmissionError("");
    setStreaming(true);
    setFirstTokenReceived(false);
    nearBottomRef.current = true;
    setMessages((current) => [...current, userMessage, streamMessage]);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await api.sendMessage(sessionId, content, controller.signal);
      if (!response.ok) {
        const body = await response.text();
        throw new Error(body || `Request failed with status ${response.status}`);
      }

      if (!response.body) throw new Error("The server did not return a response stream.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let eventName = "";
      let eventData = [];

      function consumeEvent() {
        if (!eventName && eventData.length === 0) return;
        const raw = eventData.join("\n");
        const data = parseSseData(raw);

        if (activeSessionIdRef.current !== sessionId) return;

        if (eventName === "user_message") {
          if (data?.id) {
            setMessages((current) => {
              if (current.some((message) => message.id === data.id)) return current;
              return current.map((message) =>
                message.id === userMessage.id ? { ...data, role: data.role || "USER", citations: data.citations || [] } : message,
              );
            });
          }
        } else if (eventName === "token") {
          setFirstTokenReceived(true);
          const token = typeof data === "string" ? data : "";
          setMessages((current) => current.map((message) =>
            message.id === streamMessage.id
              ? { ...message, content: `${message.content}${token}` }
              : message,
          ));
        } else if (eventName === "assistant_message") {
          setMessages((current) => current.map((message) =>
            message.id === streamMessage.id
              ? {
                  ...data,
                  role: data?.role || "ASSISTANT",
                  citations: Array.isArray(data?.citations) ? data.citations : [],
                  content: data?.content ?? message.content,
                }
              : message,
          ));
        } else if (eventName === "done") {
          setStreaming(false);
          void api.getMessages(sessionId).then((persisted) => {
            if (activeSessionIdRef.current === sessionId) {
              setMessages(normalizeMessages(persisted));
            }
          }).catch(() => {});
        }

        eventName = "";
        eventData = [];
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (line === "") {
            consumeEvent();
          } else if (line.startsWith("event:")) {
            eventName = line.slice(6).trim();
          } else if (line.startsWith("data:")) {
            eventData.push(line.slice(5).trimStart());
          }
        }
      }
      buffer += decoder.decode();
      if (buffer) {
        for (const line of buffer.split(/\r?\n/)) {
          if (line.startsWith("event:")) eventName = line.slice(6).trim();
          if (line.startsWith("data:")) eventData.push(line.slice(5).trimStart());
        }
      }
      consumeEvent();
    } catch (error) {
      if (error?.name !== "AbortError" && activeSessionIdRef.current === sessionId) {
        setSubmissionError(error instanceof Error ? error.message : "Could not send message");
        setDraft((current) => current || content);
        setMessages((current) => current.filter((message) => message.id !== streamMessage.id));
      }
    } finally {
      if (activeSessionIdRef.current === sessionId) {
        setStreaming(false);
        abortRef.current = null;
      }
    }
  }

  function stopGeneration() {
    abortRef.current?.abort();
    abortRef.current = null;
    setStreaming(false);
    setMessages((current) => current.filter((message) => !message.id?.startsWith("stream-")));
  }

  function handleScroll(event) {
    const element = event.currentTarget;
    const distance = element.scrollHeight - element.scrollTop - element.clientHeight;
    nearBottomRef.current = distance < 120;
    setShowScrollButton(distance > 180);
  }

  function reindexRepository() {
    if (repository?.indexStatus === "FAILED" || repository?.indexStatus === "READY") {
      resetMutation.mutate(repoId, {
        onSuccess: () => indexMutation.mutate(repoId),
      });
    } else {
      indexMutation.mutate(repoId);
    }
  }

  async function deleteSession(session) {
    if (!session?.id) return;

    await deleteSessionMutation.mutateAsync(session.id);

    const remaining = sessions.filter((item) => item.id !== session.id);
    setSessions(remaining);
    queryClient.setQueryData(
      queryKeys.chat.sessions(repoId),
      remaining,
    );

    if (activeSessionIdRef.current === session.id) {
      abortRef.current?.abort();
      abortRef.current = null;
      activeSessionIdRef.current = null;
      setActiveSession(null);
      setMessages([]);
      setMessagesLoading(false);
      setMessagesError(null);
      setStreaming(false);
      setFirstTokenReceived(false);
      setDraft("");
      setSubmissionError("");

      if (remaining.length > 0) {
        void openSession(remaining[0]);
      } else {
        autoCreateRef.current = repoId;
        setMobileSessionsOpen(false);
      }
    }
  }

  if (repoQuery.isLoading) {
    return (
      <div className="grid h-full min-h-0 md:grid-cols-[248px_minmax(0,1fr)]">
        <Skeleton className="hidden md:block" />
        <Skeleton />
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
            <Button variant="outline" onClick={() => repoQuery.refetch()}><RefreshCw /> Try again</Button>
            <Button variant="ghost" render={<Link to="/dashboard" />}><ArrowLeft /> Back</Button>
          </div>
        </Empty>
      </div>
    );
  }

  const sidebarProps = {
    repository,
    sessions,
    activeSession,
    loading: sessionsLoading,
    error: sessionsError,
    creating: creatingSession,
    onCreate: () => void createSession(),
    onSelect: (session) => void openSession(session),
    onRetry: () => void loadSessions(),
    onDelete: (session) => void deleteSession(session),
    onReindex: reindexRepository,
    reindexing: indexMutation.isPending || resetMutation.isPending,
  };

  return (
    <div className="grid h-full min-h-0 md:grid-cols-[248px_minmax(0,1fr)]">
      <ChatSidebar {...sidebarProps} className="nexoria-chat-sidebar hidden border-r border-sidebar-border md:flex" />

      <section className="nexoria-chat-workspace flex min-h-0 min-w-0 flex-col overflow-hidden">
        <header className="flex min-h-16 shrink-0 items-center justify-between gap-3 border-b border-border px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Sheet open={mobileSessionsOpen} onOpenChange={setMobileSessionsOpen}>
              <SheetTrigger
                render={<Button size="icon" variant="outline" className="shrink-0 md:hidden" aria-label="Open chat sessions" />}
              >
                <Menu />
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px] p-0 md:hidden">
                <SheetTitle className="sr-only">Repository chats</SheetTitle>
                <ChatSidebar {...sidebarProps} className="h-full" />
              </SheetContent>
            </Sheet>
            <LanguageBadge language={repository?.language} showLabel={false} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{title}</p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {repository?.chunkCount ? `${repository.chunkCount.toLocaleString()} indexed chunks` : "Repository workspace"}
              </p>
            </div>
          </div>
          <IndexStatusBadge status={repository?.indexStatus} className="shrink-0" />
        </header>

        {repository?.indexStatus !== "READY" ? (
          <IndexingState
            repository={repository}
            onRetry={reindexRepository}
            retrying={indexMutation.isPending || resetMutation.isPending}
          />
        ) : !activeSession ? (
          <div className="min-h-0 flex-1 overflow-y-auto px-5">
            <ChatEmptyState repositoryName={repository?.name} onPrompt={(prompt) => setDraft(prompt)} />
          </div>
        ) : (
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            {messages.length === 0 && !messagesLoading && !messagesError ? (
              <div
                ref={scrollerRef}
                onScroll={handleScroll}
                className="min-h-0 flex-1 overflow-y-auto px-5"
              >
                <ChatEmptyState repositoryName={repository?.name} onPrompt={(prompt) => setDraft(prompt)} />
              </div>
            ) : (
              <div className="flex min-h-0 flex-1 flex-col" onScrollCapture={handleScroll}>
                <ChatMessages
                  messages={messages}
                  loading={messagesLoading}
                  error={messagesError}
                  streaming={streaming}
                  firstTokenReceived={firstTokenReceived}
                  repository={repository}
                  user={user}
                  scrollerRef={scrollerRef}
                  showScrollButton={showScrollButton}
                  onScrollToBottom={scrollToBottom}
                  onRetry={() => openSession(activeSession)}
                />
              </div>
            )}
            <ChatComposer
              value={draft}
              onChange={setDraft}
              onSubmit={() => void sendMessage()}
              onStop={stopGeneration}
              streaming={streaming}
              disabled={repository?.indexStatus !== "READY"}
              error={submissionError}
            />
          </div>
        )}
      </section>
    </div>
  );
}
