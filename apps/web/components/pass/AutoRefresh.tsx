"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Re-renders the (server) page every few seconds, so a pending payment turns into its result without a reload. */
export default function AutoRefresh({ seconds }: { seconds: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => router.refresh(), seconds * 1000);
    return () => clearInterval(id);
  }, [router, seconds]);
  return null;
}
