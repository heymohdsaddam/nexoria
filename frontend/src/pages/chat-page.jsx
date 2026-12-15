import { useParams } from "react-router";

export default function ChatPage() {
  const { repoId } = useParams();

  return (
    <section className="mx-auto max-w-5xl space-y-3 p-6 py-10 md:p-10">
      <h1 className="text-3xl font-semibold tracking-tight">Repository chat</h1>
      <p className="text-muted-foreground">
        Chat for repository{" "}
        <span className="font-mono text-foreground">{repoId}</span> will be
        available when the chat module is implemented.
      </p>
    </section>
  );
}
