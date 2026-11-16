"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

/** Copies a coupon code, and says so for a moment. */
export default function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          // clipboard blocked: the code is still on screen to copy by hand
        }
      }}
      className="inline-flex items-center gap-1.5 bg-[#4a1424] px-3.5 py-2 font-yatra text-[14px] text-[#ffe6a8] shadow-[0_3px_0_#2a0812] transition hover:bg-[#5c1a2e] active:translate-y-[2px] active:shadow-[0_1px_0_#2a0812]"
    >
      {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Copied" : "Copy"}
    </button>
  );
}
