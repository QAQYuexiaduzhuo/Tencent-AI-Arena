"use client";

import { ExamplePrompts } from "@/components/example-prompts";
import type { ChatModeId } from "@/lib/chat-modes";

interface WelcomePanelProps {
  mode: ChatModeId;
}

export function WelcomePanel({ mode }: WelcomePanelProps) {
  return (
    <div className="soft-enter mx-auto flex w-full max-w-3xl flex-col gap-6 py-4 sm:py-8">
      <section className="overflow-hidden rounded-lg border border-white/10 bg-white/[0.045] shadow-panel">
        <div className="relative min-h-44 overflow-hidden">
          <img
            src="/official-home-1.jpg"
            alt="王者荣耀官网首页图"
            className="h-64 w-full object-cover sm:h-72"
          />
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <p className="text-sm leading-7 text-rally-paper/72">
            你好，我是你的赛事陪伴助手。你可以和我聊赛事故事、英雄精神、应援表达，
            也可以让我在你低落的时候给你一点鼓励。
          </p>

          <ExamplePrompts mode={mode} variant="welcome" />
        </div>
      </section>
    </div>
  );
}
