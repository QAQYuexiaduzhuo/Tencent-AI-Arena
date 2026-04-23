"use client";

import { useChatActions } from "@/components/chat-window";
import { examplePromptsByMode, type ChatModeId } from "@/lib/chat-modes";

interface ExamplePromptsProps {
  mode: ChatModeId;
  variant?: "sidebar" | "welcome";
}

export function ExamplePrompts({ mode, variant = "sidebar" }: ExamplePromptsProps) {
  const { sendPrompt, isSending } = useChatActions();
  const isWelcome = variant === "welcome";
  const prompts = examplePromptsByMode[mode];

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-rally-paper">示例问题</h3>
        {isWelcome ? (
          <span className="text-xs text-rally-paper/42">点击后直接发送</span>
        ) : (
          <span className="text-xs text-rally-paper/38">快捷指令</span>
        )}
      </div>

      <div className={isWelcome ? "grid gap-2 sm:grid-cols-2" : "flex flex-wrap gap-2"}>
        {prompts.map((prompt, index) => (
          <button
            key={prompt}
            type="button"
            onClick={() => sendPrompt(prompt)}
            disabled={isSending}
            className={[
              "group text-left transition disabled:cursor-not-allowed disabled:opacity-45",
              isWelcome
                ? "rounded-lg border border-white/10 bg-white/[0.045] px-4 py-3 hover:border-rally-gold/48 hover:bg-rally-gold/10"
                : "rounded-full bg-white/[0.05] px-3.5 py-2 hover:bg-rally-blue/10 hover:shadow-[0_0_0_1px_rgba(90,167,255,0.24),0_10px_22px_rgba(90,167,255,0.08)]"
            ].join(" ")}
          >
            {isWelcome ? (
              <span className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[linear-gradient(180deg,rgba(246,203,90,0.2),rgba(246,203,90,0.08))] text-xs font-semibold text-rally-gold">
                  {index + 1}
                </span>
                <span className="text-sm leading-5 text-rally-paper/78 group-hover:text-rally-paper">
                  {prompt}
                </span>
              </span>
            ) : (
              <span className="text-sm leading-5 text-rally-paper/72 group-hover:text-rally-paper">
                #{prompt}
              </span>
            )}
          </button>
        ))}
      </div>
    </section>
  );
}
