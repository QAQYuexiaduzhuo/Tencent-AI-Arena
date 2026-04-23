"use client";

import {
  createContext,
  FormEvent,
  KeyboardEvent,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import { FollowUpSuggestions } from "@/components/follow-up-suggestions";
import { MessageBubble } from "@/components/message-bubble";
import { ModeSwitcher } from "@/components/mode-switcher";
import { Sidebar } from "@/components/sidebar";
import { WelcomePanel } from "@/components/welcome-panel";
import {
  defaultChatModeId,
  followUpSuggestions,
  type ChatModeId
} from "@/lib/chat-modes";
import type { ChatHistoryItem, ChatMessage, ServerStreamEvent } from "@/lib/types";

interface ChatActionContextValue {
  sendPrompt: (prompt: string) => void;
  isSending: boolean;
}

const ChatActionContext = createContext<ChatActionContextValue | null>(null);

export function useChatActions() {
  const context = useContext(ChatActionContext);

  if (!context) {
    return {
      sendPrompt: () => undefined,
      isSending: false
    };
  }

  return context;
}

function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function toHistory(messages: ChatMessage[]): ChatHistoryItem[] {
  return messages
    .filter((message) => !message.localOnly && message.status !== "error")
    .filter((message) => message.content.trim().length > 0)
    .map((message) => ({
      role: message.role,
      content: message.content
    }));
}

function ChatActionProvider({
  children,
  value
}: {
  children: ReactNode;
  value: ChatActionContextValue;
}) {
  return <ChatActionContext.Provider value={value}>{children}</ChatActionContext.Provider>;
}

interface ChatWindowProps {
  sidebar?: ReactNode;
}

export function ChatWindow({ sidebar }: ChatWindowProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [phase, setPhase] = useState<"idle" | "thinking" | "generating">("idle");
  const [mode, setMode] = useState<ChatModeId>(defaultChatModeId);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const userIdRef = useRef(`web-${createId()}`);

  const latestDoneAssistantId = useMemo(() => {
    return [...messages]
      .reverse()
      .find(
        (message) =>
          message.role === "assistant" &&
          message.status === "done" &&
          message.content.trim().length > 0
      )?.id;
  }, [messages]);

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth"
      });
    });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const updateAssistantMessage = useCallback((id: string, patch: Partial<ChatMessage>) => {
    setMessages((current) =>
      current.map((message) => (message.id === id ? { ...message, ...patch } : message))
    );
  }, []);

  const finishAssistantMessage = useCallback((id: string) => {
    setMessages((current) =>
      current.map((message) =>
        message.id === id && message.status !== "error"
          ? {
              ...message,
              status: "done"
            }
          : message
      )
    );
  }, []);

  const appendAssistantContent = useCallback((id: string, content: string) => {
    setMessages((current) =>
      current.map((message) =>
        message.id === id
          ? {
              ...message,
              content: `${message.content}${content}`,
              status: "streaming"
            }
          : message
      )
    );
  }, []);

  const handleStreamEvent = useCallback(
    (event: ServerStreamEvent, assistantId: string) => {
      if (event.type === "delta") {
        setPhase("generating");
        appendAssistantContent(assistantId, event.content);
        return;
      }

      if (event.type === "error") {
        updateAssistantMessage(assistantId, {
          content: event.message || "生成失败，请稍后再试。",
          status: "error"
        });
        return;
      }

      finishAssistantMessage(assistantId);
    },
    [appendAssistantContent, finishAssistantMessage, updateAssistantMessage]
  );

  const sendPrompt = useCallback(
    async (prompt: string) => {
      const text = prompt.trim();

      if (!text || isSending) {
        return;
      }

      const history = toHistory(messages);
      const userMessage: ChatMessage = {
        id: createId(),
        role: "user",
        content: text,
        createdAt: Date.now(),
        status: "done",
        mode
      };
      const assistantId = createId();
      const assistantMessage: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        createdAt: Date.now(),
        status: "streaming",
        mode
      };

      setMessages((current) => [...current, userMessage, assistantMessage]);
      setInput("");
      setIsSending(true);
      setPhase("thinking");

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message: text,
            history,
            userId: userIdRef.current,
            mode
          })
        });

        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as
            | { error?: { message?: string } }
            | null;
          throw new Error(data?.error?.message || "请求失败，请稍后再试。");
        }

        if (!response.body) {
          throw new Error("服务端没有返回流式内容。");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();

          if (done) {
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const blocks = buffer.split(/\n\n|\r\n\r\n/);
          buffer = blocks.pop() ?? "";

          for (const block of blocks) {
            const dataLines = block
              .split(/\r?\n/)
              .map((line) => line.trim())
              .filter((line) => line.startsWith("data:"))
              .map((line) => line.replace(/^data:\s?/, ""));

            if (dataLines.length === 0) {
              continue;
            }

            const data = dataLines.join("\n");

            try {
              handleStreamEvent(JSON.parse(data) as ServerStreamEvent, assistantId);
            } catch {
              handleStreamEvent(
                {
                  type: "error",
                  message: "流式数据解析失败，请重新发送。"
                },
                assistantId
              );
            }
          }
        }

        finishAssistantMessage(assistantId);
      } catch (error) {
        updateAssistantMessage(assistantId, {
          content: error instanceof Error ? error.message : "网络异常，请稍后再试。",
          status: "error"
        });
      } finally {
        setIsSending(false);
        setPhase("idle");
        inputRef.current?.focus();
      }
    },
    [finishAssistantMessage, handleStreamEvent, isSending, messages, mode, updateAssistantMessage]
  );

  const actionContext = useMemo(
    () => ({
      sendPrompt,
      isSending
    }),
    [sendPrompt, isSending]
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendPrompt(input);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendPrompt(input);
    }
  }

  function clearMessages() {
    if (isSending) {
      return;
    }

    setMessages([]);
  }

  return (
    <ChatActionProvider value={actionContext}>
      {sidebar ?? <Sidebar mode={mode} />}
      <section className="soft-enter flex min-h-[640px] flex-col overflow-hidden rounded-lg border border-white/10 bg-graphite-900/78 shadow-panel lg:min-h-[calc(100vh-128px)]">
        <div className="flex flex-col gap-3 border-b border-white/10 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <p className="text-sm font-semibold text-rally-paper">对话工作台</p>
            <p className="mt-1 text-xs text-rally-paper/54">
              {phase === "thinking"
                ? "正在思考"
                : phase === "generating"
                  ? "正在生成"
                  : "支持多轮上下文与实时流式回复"}
            </p>
          </div>

          <button
            type="button"
            onClick={clearMessages}
            disabled={isSending || messages.length === 0}
            className="w-fit rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-rally-paper/70 transition hover:border-rally-red/45 hover:bg-rally-red/10 hover:text-rally-paper disabled:cursor-not-allowed disabled:opacity-45"
          >
            清空对话
          </button>
        </div>

        <ModeSwitcher value={mode} onChange={setMode} disabled={isSending} />

        <div ref={scrollRef} className="scroll-area flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-5">
          {messages.length === 0 ? (
            <WelcomePanel mode={mode} />
          ) : (
            messages.map((message) => (
              <div key={message.id}>
                <MessageBubble message={message} />
                {message.id === latestDoneAssistantId && message.status === "done" ? (
                  <FollowUpSuggestions
                    suggestions={followUpSuggestions[message.mode ?? mode]}
                    disabled={isSending}
                    onSelect={sendPrompt}
                  />
                ) : null}
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSubmit} className="border-t border-white/10 bg-graphite-950/54 p-4 sm:p-5">
          <div className="command-deck rounded-[18px] border border-white/10 p-3.5">
            <div className="mb-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-rally-blue shadow-[0_0_14px_rgba(90,167,255,0.45)]" />
                <p className="text-xs font-medium text-rally-paper/54">输入指令</p>
              </div>
              <span className="command-hint px-2.5 py-1 text-[11px] text-rally-paper/42">
                {isSending ? "智能体生成中" : "Enter 发送"}
              </span>
            </div>

            <textarea
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入你想聊的问题，比如“给我讲一个热血赛事故事”"
              disabled={isSending}
              rows={3}
              className="max-h-40 min-h-24 w-full resize-none border-0 bg-transparent text-sm leading-7 text-rally-paper outline-none placeholder:text-rally-paper/34 disabled:cursor-not-allowed"
            />

            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-rally-paper/42">Shift + Enter 换行，适合连续输入更长的问题</p>
              <button
                type="submit"
                disabled={isSending || input.trim().length === 0}
                className="rounded-lg bg-[linear-gradient(180deg,#f9d875,#f2bd38)] px-5 py-2.5 text-sm font-semibold text-graphite-950 shadow-[0_10px_24px_rgba(246,203,90,0.18)] transition hover:bg-[linear-gradient(180deg,#fde08a,#f6cb5a)] disabled:cursor-not-allowed disabled:bg-white/12 disabled:text-rally-paper/36 disabled:shadow-none"
              >
                {isSending ? "生成中" : "发送"}
              </button>
            </div>
          </div>
        </form>
      </section>
    </ChatActionProvider>
  );
}
