"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { safeLandingPath } from "@/lib/landingPath";
import { LAST_PAGE_KEY } from "@/lib/navigation";
import { readStorage } from "@/lib/storage";

export default function Home() {
  const { loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    // `replace`, so Back leaves the app instead of landing here and bouncing forward again.
    router.replace(safeLandingPath(readStorage(LAST_PAGE_KEY)));
  }, [loading, router]);

  return null;
}
