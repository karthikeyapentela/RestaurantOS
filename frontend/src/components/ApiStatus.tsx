"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export default function ApiStatus() {
  const [status, setStatus] = useState("checking…");
  useEffect(() => {
    fetch(`${API_URL}/health`)
      .then((r) => r.json())
      .then((d) => setStatus(`api ${d.status} · db ${d.database} · redis ${d.redis}`))
      .catch(() => setStatus("api offline"));
  }, []);
  return <p className="font-mono text-xs text-neutral-500">{status}</p>;
}
