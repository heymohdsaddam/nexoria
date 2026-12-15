import Navbar from "@/components/common/navbar";
import { Outlet } from "react-router";

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  );
}
