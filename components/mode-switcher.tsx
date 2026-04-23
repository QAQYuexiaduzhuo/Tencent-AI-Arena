"use client";

import { chatModes, type ChatModeId } from "@/lib/chat-modes";

interface ModeSwitcherProps {
  value: ChatModeId;
  disabled?: boolean;
  onChange: (mode: ChatModeId) => void;
}

export function ModeSwitcher({ value, disabled, onChange }: ModeSwitcherProps) {
  return (
    <section className="border-b border-white/10 px-4 py-4 sm:px-5">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-rally-paper">能力模式</p>
        <p className="text-xs leading-5 text-rally-paper/50">
          选择当前对话方向，发送时会随问题一起传给后端，便于后续扩展专属提示词。
        </p>
      </div>

      <div className="mt-3 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
        {chatModes.map((mode) => {
          const active = mode.id === value;

          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => onChange(mode.id)}
              disabled={disabled}
              className={[
                "group rounded-lg px-3.5 py-3.5 text-left transition duration-200 disabled:cursor-not-allowed disabled:opacity-45",
                active
                  ? "bg-[linear-gradient(180deg,rgba(246,203,90,0.24),rgba(246,203,90,0.1))] text-rally-paper shadow-glow"
                  : "bg-white/[0.05] text-rally-paper/72 hover:bg-rally-blue/10 hover:shadow-[0_0_0_1px_rgba(90,167,255,0.22),0_12px_28px_rgba(90,167,255,0.08)] hover:text-rally-paper"
              ].join(" ")}
            >
              <span className="flex items-start justify-between gap-3">
                <span className="block">
                  <span className={`block text-sm ${active ? "font-semibold" : "font-medium"}`}>
                    {mode.label}
                  </span>
                  <span className="mt-1.5 block text-xs leading-5 text-rally-paper/50">
                    {mode.description}
                  </span>
                </span>
                <span
                  className={[
                    "mt-0.5 h-2.5 w-2.5 rounded-full transition",
                    active
                      ? "bg-rally-gold shadow-[0_0_18px_rgba(246,203,90,0.45)]"
                      : "bg-white/14 group-hover:bg-rally-blue group-hover:shadow-[0_0_14px_rgba(90,167,255,0.35)]"
                  ].join(" ")}
                />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
