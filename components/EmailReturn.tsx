"use client";

import { useEffect } from "react";

// Supabase falls back to Site URL when it cannot redirect directly to the account.
export function EmailReturn() {
  useEffect(() => {
    const { search, hash } = window.location;
    const params = new URLSearchParams(search);
    const fragment = new URLSearchParams(hash.slice(1));
    if (params.has("code") || params.has("error") || fragment.has("error")) {
      window.location.replace(`/formacion/cuenta${search}${hash}`);
    }
  }, []);
  return null;
}
