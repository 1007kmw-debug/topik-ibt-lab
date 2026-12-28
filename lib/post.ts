import { useEffect, useRef, useState } from "react";

// Lock synchronously before React renders disabled buttons, including same-tick clicks.
export function useGradingGuard() {
  const locked = useRef(false);
  const [coolingDown, setCoolingDown] = useState(false);

  useEffect(() => {
    if (!coolingDown) return;
    const timer = window.setTimeout(() => {
      locked.current = false;
      setCoolingDown(false);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [coolingDown]);

  function begin() {
    if (locked.current) return false;
    locked.current = true;
    return true;
  }

  return { begin, finish: () => setCoolingDown(true), coolingDown };
}

export async function post<T>(
  url: string,
  body: FormData | object,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    signal,
    ...(body instanceof FormData
      ? { body }
      : { body: JSON.stringify(body), headers: { "Content-Type": "application/json" } }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(data?.error || "Request failed. Please try again.");
  }
  return data;
}
