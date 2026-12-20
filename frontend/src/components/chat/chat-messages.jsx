import { ChevronDown, LoaderCircle } from "lucide-react";

import { ChatMarkdown } from "@/components/chat/chat-markdown";
import { CitationChips } from "@/components/chat/citation-chips";
import { NexoriaIcon } from "@/components/icons/nexoria-icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function ChatMessages({
  messages,
  loading,
  error,
  streaming,
  repository,
  user,
  scrollerRef,
  showScrollButton,
  onScrollToBottom,
  onRetry,
}) {
  return (
    <div ref={scrollerRef} className="relative min-h-0 flex-1 overflow-y-auto px-3 py-5 sm:px-6">
      {loading ? (
        <div className="mx-auto max-w-3xl space-y-4">
          <Skeleton className="ml-auto h-16 w-2/3 rounded-xl" />
          <Skeleton className="h-24 w-3/4 rounded-xl" />
        </div>
      ) : error ? (
        <div className="mx-auto max-w-md rounded-xl border border-destructive/20 bg-destructive/5 p-5 text-center">
          <p className="text-sm text-destructive">{error}</p>
          <Button variant="outline" className="mt-3" onClick={onRetry}>Try again</Button>
        </div>
      ) : (
        <div className="mx-auto max-w-3xl space-y-6">
          {messages.map((message) => {
            const isUser = message.role === "USER";
            return (
              <div
                key={message.id || `${message.role}-${message.createdAt}`}
                className={cn("flex gap-3", isUser ? "justify-end" : "justify-start")}
              >
                {!isUser && <NexoriaIcon className="size-8 shrink-0 rounded-lg" />}
                <div
                  className={cn(
                    "min-w-0",
                    isUser ? "max-w-[82%]" : "max-w-[calc(82%-44px)] flex-1",
                  )}
                >
                  <div
                    className={cn(
                      "px-4 py-3 text-sm leading-6",
                      isUser
                          ? "rounded-2xl rounded-br-md border border-primary/15 bg-accent whitespace-pre-wrap"
                          : "rounded-xl",
                    )}
                  >
                    {isUser ? (
                      message.content
                    ) : (
                      <>
                        {streaming && message.id?.startsWith("stream") && !message.content ? (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <LoaderCircle className="size-4 animate-spin" />
                            Generating response…
                          </div>
                        ) : (
                          <ChatMarkdown isAnimating={streaming && message.id?.startsWith("stream")}>
                            {message.content}
                          </ChatMarkdown>
                        )}
                        {!message.id?.startsWith("stream") && (
                          <CitationChips citations={message.citations} repository={repository} />
                        )}
                        {streaming && message.id?.startsWith("stream") && message.content && (
                          <span className="ml-1 inline-block h-4 w-1 animate-pulse rounded-full bg-primary align-middle" />
                        )}
                      </>
                    )}
                  </div>
                </div>
                {isUser && (
                  <Avatar size="sm" className="mt-1">
                    {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
                    <AvatarFallback>{(user?.displayName || user?.githubUsername || "U").charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showScrollButton && (
        <Button
          size="icon"
          variant="outline"
          className="fixed bottom-28 right-5 z-20 rounded-full shadow-floating"
          onClick={onScrollToBottom}
          aria-label="Scroll to latest message"
        >
          <ChevronDown />
        </Button>
      )}
    </div>
  );
}
