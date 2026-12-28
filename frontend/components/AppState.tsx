"use client";

import { ApiError, get, post } from "@/lib/api";
import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";

const KEY = "fa-demo-key";
const readKey = () => { try { return sessionStorage.getItem(KEY) ?? ""; } catch { return ""; } };
const setDemoKey = (v: string) => {
  try { sessionStorage.setItem(KEY, v); } catch {}
  window.dispatchEvent(new Event(KEY));
};
const subscribe = (cb: () => void) => {
  window.addEventListener(KEY, cb);
  return () => window.removeEventListener(KEY, cb);
};
let booted = false; // one reset per page load

function useAppValue() {
  const demoKey = useSyncExternalStore(subscribe, readKey, () => "");
  const [tasks, setTasks] = useState<Record<string, string>>({}); // empty after reload
  const [version, setVersion] = useState(0);
  const [resetCount, setResetCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action: () => Promise<unknown>, needsKey = false) {
    if (needsKey && !demoKey) return setError("Enter the demo key first.");
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (e) {
      const err = e as ApiError;
      setError(err.status === 401 ? "Wrong demo key." : err.message);
    } finally {
      setBusy(false);
      setVersion((v) => v + 1);
    }
  }

  useEffect(() => {
    if (booted) return;
    booted = true;
    const key = readKey();
    if (key) run(() => post("/reset", key));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    demoKey, setDemoKey, version, busy, error, run, tasks, resetCount,
    setTask: (invoiceId: string, taskId: string) => setTasks((t) => ({ ...t, [invoiceId]: taskId })),
    clearTasks: () => { setTasks({}); setResetCount((n) => n + 1); },
  };
}

const Ctx = createContext<ReturnType<typeof useAppValue> | null>(null);
export const useApp = () => useContext(Ctx)!;

export function AppProvider({ children }: { children: React.ReactNode }) {
  return <Ctx.Provider value={useAppValue()}>{children}</Ctx.Provider>;
}

/** Fetches a path, refetches after any action, polls every 2s while a task is running. */
export function useLoad<T>(path: string | null): { data?: T; error?: string } {
  const { version } = useApp();
  const [state, setState] = useState<{ path?: string; data?: T; error?: string }>({});

  useEffect(() => {
    if (!path) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const load = () =>
      get<T>(path)
        .then((data) => {
          if (!alive) return;
          setState({ path, data });
          if ((data as { status?: string }).status === "running") timer = setTimeout(load, 2000);
        })
        .catch((e: ApiError) => {
          if (!alive) return;
          setState((s) => ({ path, data: e.status === 404 || s.path !== path ? undefined : s.data, error: e.message }));
          if (!e.status || e.status >= 500) timer = setTimeout(load, 2000);
        });
    load();
    return () => { alive = false; clearTimeout(timer); };
  }, [path, version]);

  return path && state.path === path ? state : {};
}