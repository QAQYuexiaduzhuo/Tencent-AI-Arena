import type { ChatModeId } from "@/lib/chat-modes";

export type ChatRole = "user" | "assistant";

export interface ChatHistoryItem {
  role: ChatRole;
  content: string;
}

export interface ChatMessage extends ChatHistoryItem {
  id: string;
  createdAt: number;
  status?: "streaming" | "done" | "error";
  localOnly?: boolean;
  mode?: ChatModeId;
}

export interface ChatRequestPayload {
  message: string;
  history: ChatHistoryItem[];
  userId?: string;
  mode?: ChatModeId | string;
}

export type ServerStreamEvent =
  | {
      type: "delta";
      content: string;
    }
  | {
      type: "error";
      message: string;
    }
  | {
      type: "done";
    };

export interface ApiErrorResponse {
  error: {
    message: string;
    code?: string;
  };
}
