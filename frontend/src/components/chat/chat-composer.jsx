import { ArrowUp, Square } from "lucide-react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function ChatComposer({ value, onChange, onSubmit, onStop, streaming, disabled, error }) {
  const textareaRef = useRef(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "0px";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
  }, [value]);

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (!streaming && value.trim() && !disabled) onSubmit();
    }
  }

  return (
    <div className="shrink-0 border-t border-border p-3 sm:p-4">
      <div
        className={cn(
          "mx-auto flex max-w-3xl items-end gap-2 rounded-xl border border-border bg-surface-primary p-2",
          "focus-within:border-primary/50 focus-within:ring-3 focus-within:ring-ring/15",
        )}
      >
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything about this codebase..."
          className="min-h-11 max-h-40 flex-1 resize-none border-0 bg-transparent px-3 py-2.5 leading-6 shadow-none focus-visible:ring-0"
          aria-label="Chat message"
          disabled={disabled}
        />
        {streaming ? (
          <Button size="icon" variant="outline" className="shrink-0" onClick={onStop} aria-label="Stop generation">
            <Square className="size-3.5 fill-current" />
          </Button>
        ) : (
          <Button
            size="icon"
            className="shrink-0"
            onClick={onSubmit}
            disabled={disabled || !value.trim()}
            aria-label="Send message"
          >
            <ArrowUp />
          </Button>
        )}
      </div>
      <div className="mx-auto mt-1.5 flex max-w-3xl items-center justify-between px-1 text-[11px] text-muted-foreground">
        <span>{error || "Enter to send · Shift+Enter for a new line"}</span>
        {streaming && <span className="text-primary">Generating…</span>}
      </div>
    </div>
  );
}
