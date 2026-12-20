import { BrandMark } from "@/components/common/brand-mark";

const suggestedPrompts = [
  "Explain the architecture of this repository.",
  "Where is authentication handled?",
  "How does the application work?",
  "Explain the important files and directories.",
  "Identify potential improvements in this codebase.",
  "Explain the repository indexing flow.",
];

export function ChatEmptyState({ repositoryName, onPrompt }) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center py-8 text-center sm:py-10">
      <BrandMark iconOnly iconClassName="size-10" />
      <h1 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">Understand {repositoryName || "this repository"}</h1>
      <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
        Ask repository-aware questions about architecture, implementation details, and important files.
      </p>
      <div className="mt-7 grid w-full gap-2 sm:grid-cols-2">
        {suggestedPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onPrompt(prompt)}
            className="focus-ring min-h-16 rounded-xl border border-border bg-card p-3 text-left text-sm text-muted-foreground transition-colors hover:border-primary/30 hover:bg-muted hover:text-foreground"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}
