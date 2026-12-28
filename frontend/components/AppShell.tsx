"use client";

import { AppProvider } from "./AppState";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <div className="min-h-screen md:flex">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <Navbar />
          <main className="mx-auto max-w-5xl p-4 md:p-6">{children}</main>
        </div>
      </div>
    </AppProvider>
  );
}