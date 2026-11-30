"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

export type SaveState = "idle" | "pending" | "saving" | "saved" | "error";

export function useAutosave<T>(value: T, save: (value: T) => Promise<void>, delay = 700): SaveState {
  const [saved, setSaved] = useState(value);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const persist = useEffectEvent(save);
  const dirty = !Object.is(value, saved);
  const pending = useRef<{ value: T; save: (value: T) => Promise<void> } | null>(null);

  useEffect(() => {
    pending.current = dirty ? { value, save } : null;
  });

  useEffect(() => {
    if (!dirty) return;
    const timer = setTimeout(async () => {
      setStatus("saving");
      try {
        await persist(value);
        setSaved(value);
        setStatus("saved");
      } catch {
        setStatus("error");
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [value, dirty, delay]);

  useEffect(
    () => () => {
      const last = pending.current;
      if (last) last.save(last.value).catch(() => {});
    },
    [],
  );

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (status === "saving" || status === "error") return status;
  return dirty ? "pending" : status;
}
