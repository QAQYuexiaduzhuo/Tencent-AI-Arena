import { NextResponse } from "next/server";
import { normalizeChatMode } from "@/lib/chat-modes";
import type { ChatRequestPayload, ServerStreamEvent } from "@/lib/types";
import {
  buildYuanqiPayload,
  extractDeltaContent,
  extractErrorMessage,
  normalizeHistory,
  readUpstreamError,
  REQUEST_TIMEOUT_MS,
  sseEvent,
  YUANQI_ENDPOINT
} from "@/lib/yuanqi";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function jsonError(message: string, status = 400, code = "BAD_REQUEST") {
  return NextResponse.json(
    {
      error: {
        message,
        code
      }
    },
    { status }
  );
}

function isPlaceholderEnv(value: string) {
  return value.startsWith("your_") || value.startsWith("你的");
}

function safeUserId(userId: unknown): string {
  if (typeof userId === "string" && userId.trim().length > 0) {
    return userId.trim().slice(0, 80);
  }

  return `web-${crypto.randomUUID()}`;
}

function streamError(controller: ReadableStreamDefaultController<Uint8Array>, message: string) {
  const encoder = new TextEncoder();
  const event: ServerStreamEvent = { type: "error", message };
  controller.enqueue(encoder.encode(sseEvent(event)));
}

export async function POST(request: Request) {
  const appId = process.env.YUANQI_APP_ID;
  const appKey = process.env.YUANQI_APP_KEY;

  if (!appId || !appKey) {
    return jsonError(
      "服务端还没有配置腾讯元器 YUANQI_APP_ID 或 YUANQI_APP_KEY。",
      500,
      "MISSING_ENV"
    );
  }

  if (isPlaceholderEnv(appId) || isPlaceholderEnv(appKey)) {
    return jsonError(
      "请先在 .env.local 中填写真实的腾讯元器 YUANQI_APP_ID 和 YUANQI_APP_KEY，然后重启开发服务器。",
      500,
      "PLACEHOLDER_ENV"
    );
  }

  let body: ChatRequestPayload;

  try {
    body = (await request.json()) as ChatRequestPayload;
  } catch {
    return jsonError("请求格式不正确，请发送 JSON 数据。");
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!message) {
    return jsonError("请输入要发送的问题。");
  }

  if (message.length > 4000) {
    return jsonError("单次输入内容过长，请精简后再发送。");
  }

  const chatMode = normalizeChatMode(body.mode);
  // 扩展位：后续可以把 chatMode 映射到 payload.custom_variables，
  // 或在服务端追加不同模式的系统提示词。当前版本只完成兼容接收，
  // 避免改变已经跑通的腾讯元器调用行为。
  void chatMode;

  const payload = buildYuanqiPayload({
    assistantId: appId,
    userId: safeUserId(body.userId),
    message,
    history: normalizeHistory(body.history)
  });

  const abortController = new AbortController();
  const timeout = setTimeout(() => abortController.abort(), REQUEST_TIMEOUT_MS);

  let upstreamResponse: Response;

  try {
    upstreamResponse = await fetch(YUANQI_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${appKey}`,
        "Content-Type": "application/json",
        "X-Source": "openapi",
        Accept: "text/event-stream"
      },
      body: JSON.stringify(payload),
      signal: abortController.signal
    });
  } catch (error) {
    clearTimeout(timeout);
    const isAbort = error instanceof DOMException && error.name === "AbortError";
    return jsonError(
      isAbort ? "腾讯元器接口响应超时，请稍后再试。" : "无法连接腾讯元器接口，请检查网络。",
      504,
      isAbort ? "UPSTREAM_TIMEOUT" : "UPSTREAM_NETWORK_ERROR"
    );
  }

  if (!upstreamResponse.ok) {
    clearTimeout(timeout);
    const upstreamMessage = await readUpstreamError(upstreamResponse);
    return jsonError(upstreamMessage, upstreamResponse.status, "UPSTREAM_ERROR");
  }

  if (!upstreamResponse.body) {
    clearTimeout(timeout);
    return jsonError("腾讯元器接口没有返回内容。", 502, "EMPTY_UPSTREAM_RESPONSE");
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const upstreamReader = upstreamResponse.body.getReader();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let buffer = "";
      let hasContent = false;

      const emit = (event: ServerStreamEvent) => {
        controller.enqueue(encoder.encode(sseEvent(event)));
      };

      const consumeBlock = (block: string) => {
        const dataLines = block
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter((line) => line.startsWith("data:"))
          .map((line) => line.replace(/^data:\s?/, ""));

        const data = dataLines.length > 0 ? dataLines.join("\n").trim() : block.trim();

        if (!data || data === "[DONE]") {
          return;
        }

        try {
          const json = JSON.parse(data) as unknown;
          const errorMessage = extractErrorMessage(json);

          if (errorMessage) {
            streamError(controller, errorMessage);
            return;
          }

          const content = extractDeltaContent(json);

          if (content) {
            hasContent = true;
            emit({ type: "delta", content });
          }
        } catch {
          // Some providers may stream plain text chunks; forward them safely.
          hasContent = true;
          emit({ type: "delta", content: data });
        }
      };

      try {
        while (true) {
          const { done, value } = await upstreamReader.read();

          if (done) {
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const blocks = buffer.split(/\n\n|\r\n\r\n/);
          buffer = blocks.pop() ?? "";
          blocks.forEach(consumeBlock);
        }

        if (buffer.trim()) {
          consumeBlock(buffer);
        }

        if (!hasContent) {
          streamError(controller, "智能体暂时没有返回内容，请换个问法再试。");
        }

        emit({ type: "done" });
      } catch (error) {
        const isAbort = error instanceof DOMException && error.name === "AbortError";
        streamError(
          controller,
          isAbort ? "生成超时，请稍后再试。" : "流式生成中断，请重新发送。"
        );
      } finally {
        clearTimeout(timeout);
        controller.close();
      }
    },
    cancel() {
      clearTimeout(timeout);
      abortController.abort();
      upstreamReader.cancel().catch(() => undefined);
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive"
    }
  });
}
