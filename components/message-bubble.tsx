import { CopyButton } from "@/components/copy-button";
import type { ChatMessage } from "@/lib/types";

interface MessageBubbleProps {
  message: ChatMessage;
}

function AiBadge() {
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-rally-blue/28 bg-[linear-gradient(180deg,rgba(90,167,255,0.18),rgba(90,167,255,0.08))] text-[11px] font-semibold text-rally-blue shadow-[0_8px_20px_rgba(90,167,255,0.12)]">
      AI
    </div>
  );
}

function UserBadge() {
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[linear-gradient(180deg,#f9d875,#f2bd38)] text-[11px] font-semibold text-graphite-950 shadow-[0_8px_20px_rgba(246,203,90,0.16)]">
      你
    </div>
  );
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const showCopy = !isUser && message.status !== "streaming" && message.content.trim().length > 0;

  return (
    <div className={`message-enter flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`flex max-w-[96%] items-start gap-3 sm:max-w-[84%] ${isUser ? "flex-row-reverse" : ""}`}
      >
        {isUser ? <UserBadge /> : <AiBadge />}

        <div
          className={[
            "rounded-[16px] px-4 py-3.5 text-sm leading-7 shadow-sm",
            isUser
              ? "bg-[linear-gradient(180deg,#f9d875,#f2bd38)] text-graphite-950"
              : "bg-white/[0.06] text-rally-paper shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]",
            message.status === "error" ? "bg-rally-red/12 text-rally-paper shadow-[inset_0_0_0_1px_rgba(217,75,68,0.3)]" : ""
          ].join(" ")}
        >
          <p className="whitespace-pre-wrap break-words">
            {message.content}
            {message.status === "streaming" && message.content ? (
              <span className="ml-1 inline-block h-4 w-1 translate-y-0.5 animate-pulse rounded-sm bg-rally-gold" />
            ) : null}
          </p>

          {message.status === "streaming" && !message.content ? (
            <div className="flex items-center gap-1 py-1 text-rally-paper/64">
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-rally-gold" />
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-rally-gold" />
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-rally-gold" />
              <span className="ml-2 text-xs">正在思考</span>
            </div>
          ) : null}

          {showCopy ? (
            <div className="mt-3 flex justify-end border-t border-white/10 pt-2.5">
              <CopyButton text={message.content} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
