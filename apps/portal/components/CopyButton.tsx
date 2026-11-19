"use client";

import { useState } from "react";

export default function CopyButton({ text, className = "" }: { text: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard.writeText(text).then(
          () => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          },
          () => {},
        );
      }}
      className={`rounded-md border border-plum/30 px-2.5 py-1 text-[13px] font-medium text-plum transition hover:bg-plum/10 ${className}`}
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
