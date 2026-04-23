"use client";

import { useState } from "react";

interface CopyButtonProps {
  text: string;
}

export function CopyButton({ text }: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  function resetSoon() {
    window.setTimeout(() => setStatus("idle"), 1400);
  }

  function fallbackCopy(value: string) {
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "true");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textarea);
    return copied;
  }

  async function handleCopy() {
    if (!text.trim()) {
      return;
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else if (!fallbackCopy(text)) {
        throw new Error("Copy failed");
      }

      setStatus("copied");
      resetSoon();
    } catch {
      setStatus("error");
      resetSoon();
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="rounded-md border border-white/10 px-2.5 py-1 text-xs text-rally-paper/52 transition hover:border-rally-gold/35 hover:bg-rally-gold/10 hover:text-rally-paper"
      aria-label="复制 AI 回复"
    >
      {status === "copied" ? "已复制" : status === "error" ? "复制失败" : "复制"}
    </button>
  );
}
