"use client";

import { CheckIcon, CopyIcon } from "@phosphor-icons/react/ssr";
import { useEffect, useState } from "react";

const labels = { ready: "Copy address", copied: "Copied", failed: "Select it to copy" };

export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<keyof typeof labels>("ready");

  useEffect(() => {
    if (state === "ready") return;
    const timer = setTimeout(() => setState("ready"), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = () =>
    navigator.clipboard.writeText(email).then(() => setState("copied"), () => setState("failed"));

  return (
    <button type="button" className="button" onClick={copy}>
      {state === "copied" ? <CheckIcon size={18} weight="bold" /> : <CopyIcon size={18} weight="bold" />}
      <span aria-live="polite">{labels[state]}</span>
    </button>
  );
}
