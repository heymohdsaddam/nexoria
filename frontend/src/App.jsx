import { ModeToggle } from "@/components/providers/mode-toggle";
import { QueryProvider } from "@/components/providers/query-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import "./App.css";
import heroImg from "./assets/hero.png";

function MainContent() {
  const [count, setCount] = useState(0);

  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["repoData"],
    queryFn: async () => {
      const res = await fetch("https://api.github.com/repos/facebook/react");
      if (!res.ok) throw new Error("Failed to fetch repository info");
      return res.json();
    },
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex justify-end p-4">
        <ModeToggle />
      </header>

      <section id="center">
        <div className="hero">
          <img
            src={heroImg}
            className="base"
            alt="Nexoria"
          />
        </div>
        <div>
          <h1>Nexoria</h1>
          <p>Your workspace is ready.</p>
        </div>

        <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>

        <div className="mt-4 flex flex-col items-center gap-2">
          {isPending ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Spinner /> Loading TanStack Query repo stats...
            </div>
          ) : error ? (
            <p className="text-sm text-destructive">{error.message}</p>
          ) : (
            <p className="text-sm text-muted-foreground">
              <strong>{data.full_name}</strong> — ⭐{" "}
              {data.stargazers_count.toLocaleString()} stars
            </p>
          )}
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Refetch Data
          </Button>
        </div>
      </section>

    </div>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="dark">
      <QueryProvider>
        <MainContent />
      </QueryProvider>
    </ThemeProvider>
  );
}

export default App;
