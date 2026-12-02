"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

export default function RenewPage() { return <Suspense fallback={<p>Renovando sessão...</p>}><Renew/></Suspense>; }

function Renew() {
  const router = useRouter();
  const params = useSearchParams();
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const requested = params.get("returnTo") ?? "/";
    const target = requested.startsWith("/") && !requested.startsWith("//") ? requested : "/";
    fetch("/api/auth/refresh", { method: "POST", credentials: "same-origin" })
      .then(response => { router.replace(response.ok ? target : "/login"); router.refresh(); })
      .catch(() => { router.replace("/login"); router.refresh(); });
  }, [params, router]);
  return <main style={{ padding: 40 }}><p>Renovando sessão...</p></main>;
}
