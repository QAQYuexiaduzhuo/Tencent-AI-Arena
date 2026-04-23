import type { ChatHistoryItem } from "@/lib/types";

export const YUANQI_ENDPOINT =
  "https://yuanqi.tencent.com/openapi/v1/agent/chat/completions";

export const MAX_HISTORY_MESSAGES = 12;
export const REQUEST_TIMEOUT_MS = 45000;

type UnknownRecord = Record<string, unknown>;

export interface YuanqiMessage {
  role: "user" | "assistant";
  content: Array<{
    type: "text";
    text: string;
  }>;
}

export interface YuanqiPayload {
  assistant_id: string;
  user_id: string;
  messages: YuanqiMessage[];
  stream: true;
  custom_variables: Record<string, string>;
}

export function normalizeHistory(history: unknown): ChatHistoryItem[] {
  if (!Array.isArray(history)) {
    return [];
  }

  return history
    .filter((item): item is ChatHistoryItem => {
      if (!item || typeof item !== "object") {
        return false;
      }

      const role = (item as UnknownRecord).role;
      const content = (item as UnknownRecord).content;
      return (
        (role === "user" || role === "assistant") &&
        typeof content === "string" &&
        content.trim().length > 0
      );
    })
    .map((item) => ({
      role: item.role,
      content: item.content.trim()
    }));
}

export function buildYuanqiPayload(params: {
  assistantId: string;
  userId: string;
  message: string;
  history: ChatHistoryItem[];
}): YuanqiPayload {
  const recentHistory = params.history.slice(-MAX_HISTORY_MESSAGES);

  return {
    assistant_id: params.assistantId,
    user_id: params.userId,
    messages: [
      ...recentHistory.map((item) => ({
        role: item.role,
        content: [
          {
            type: "text" as const,
            text: item.content
          }
        ]
      })),
      {
        role: "user",
        content: [
          {
            type: "text",
            text: params.message
          }
        ]
      }
    ],
    stream: true,
    // Keep this field ready for future Tencent Yuanqi custom variables.
    custom_variables: {}
  };
}

export function sseEvent(data: unknown): string {
  return `data: ${JSON.stringify(data)}\n\n`;
}

function asRecord(value: unknown): UnknownRecord | null {
  return value && typeof value === "object" ? (value as UnknownRecord) : null;
}

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function extractFromChoice(choice: unknown): string {
  const record = asRecord(choice);
  if (!record) {
    return "";
  }

  const delta = asRecord(record.delta);
  const message = asRecord(record.message);

  return (
    readString(delta?.content) ||
    readString(delta?.reasoning_content) ||
    readString(message?.content) ||
    readString(record.content) ||
    readString(record.text)
  );
}

/**
 * Tencent Yuanqi streaming responses are commonly OpenAI-compatible SSE events.
 * This parser is intentionally tolerant so the frontend receives one stable
 * event shape even if upstream nests text in slightly different fields.
 */
export function extractDeltaContent(payload: unknown): string {
  if (typeof payload === "string") {
    return payload;
  }

  const record = asRecord(payload);
  if (!record) {
    return "";
  }

  const choices = Array.isArray(record.choices) ? record.choices : [];
  const fromChoices = choices.map(extractFromChoice).join("");

  const data = asRecord(record.data);
  const fromData = data
    ? readString(data.content) ||
      readString(data.text) ||
      readString(data.answer) ||
      readString(data.output)
    : "";

  return (
    fromChoices ||
    fromData ||
    readString(record.content) ||
    readString(record.answer) ||
    readString(record.output) ||
    readString(record.text)
  );
}

export function extractErrorMessage(payload: unknown): string {
  if (typeof payload === "string") {
    return payload;
  }

  const record = asRecord(payload);
  if (!record) {
    return "";
  }

  const error = asRecord(record.error);
  return (
    readString(error?.message) ||
    readString(record.message) ||
    readString(record.error) ||
    ""
  );
}

export async function readUpstreamError(response: Response): Promise<string> {
  const fallback = `腾讯元器接口返回异常，状态码 ${response.status}`;

  try {
    const text = await response.text();
    if (!text) {
      return fallback;
    }

    try {
      const json = JSON.parse(text) as unknown;
      return extractErrorMessage(json) || fallback;
    } catch {
      return text.slice(0, 180);
    }
  } catch {
    return fallback;
  }
}
