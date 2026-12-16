"use client";

import { useEffect, useRef, useState } from "react";
import type { PublicState } from "@/lib/types";

/** Live demo state over Server-Sent Events, with polling as a fallback. */
export function useDemoState() {
  const [state, setState] = useState<PublicState | null>(null);
  const [connected, setConnected] = useState(false);
  const offset = useRef(0);

  useEffect(() => {
    let es: EventSource | null = null;
    let poll: ReturnType<typeof setInterval> | null = null;
    let stopped = false;
    // EventSource can't send headers, so the optional console key travels as ?key=.
    const key = new URLSearchParams(window.location.search).get("key");
    const qs = key ? `?key=${encodeURIComponent(key)}` : "";

    const apply = (s: PublicState) => {
      offset.current = s.meta.serverTime - Date.now();
      setState(s);
    };

    const startPolling = () => {
      if (poll) return;
      poll = setInterval(async () => {
        try {
          const r = await fetch(`/api/state${qs}`, { cache: "no-store" });
          if (r.ok) apply(await r.json());
        } catch {}
      }, 1500);
    };

    const connect = () => {
      if (stopped) return;
      es = new EventSource(`/api/stream${qs}`);
      es.onopen = () => {
        setConnected(true);
        if (poll) {
          clearInterval(poll);
          poll = null;
        }
      };
      es.onmessage = (e) => {
        try {
          apply(JSON.parse(e.data));
        } catch {}
      };
      es.onerror = () => {
        setConnected(false);
        startPolling();
      };
    };

    connect();
    return () => {
      stopped = true;
      es?.close();
      if (poll) clearInterval(poll);
    };
  }, []);

  return { state, connected, serverNow: () => Date.now() + offset.current };
}

/** Re-render on an interval (for countdowns and live timers). */
export function useTick(ms = 250) {
  const [, set] = useState(0);
  useEffect(() => {
    const t = setInterval(() => set((n) => n + 1), ms);
    return () => clearInterval(t);
  }, [ms]);
}

export async function post(url: string, body: unknown = {}) {
  const key = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("key") : null;
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...(key ? { "x-console-key": key } : {}) },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? `Request failed (${res.status})`);
  }
  return res.json();
}
