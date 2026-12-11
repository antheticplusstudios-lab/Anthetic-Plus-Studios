/** Canonical LLM router. Automation-scoped credentials are preferred; DB3 remains the platform fallback. */
import { db2Admin, db3Admin } from "@/server/db/clients.server";
import { decryptSecret } from "@/server/security/envelope.server";
import {
  keySourceForRequest,
  orderKeys,
  modelFor,
  type PoolKey,
  type ProviderPool,
} from "@/lib/provider-pool";

type Admin = typeof db3Admin;
type ApiKeyRow = {
  id: string;
  provider_key: string;
  key_ciphertext: string;
  model: string | null;
  cooldown_until: string | null;
  request_count: number;
  error_count: number;
  priority: number;
  source?: "db2" | "db3";
};
export type ChatMsg = { role: "system" | "user" | "assistant"; content: string };
export type RouteResult = {
  reply: string;
  provider: string;
  model: string;
  tokensIn: number;
  tokensOut: number;
};
type Opts = {
  automationId?: string | null;
  clientId?: string | null;
  maxTokens?: number;
  temperature?: number;
  provider?: string;
  keyLabel?: string;
  model?: string;
  jsonMode?: boolean;
  /** Per-automation provider pool (from DB2 client_automations.config.provider_pool). */
  pool?: ProviderPool | null;
  signal?: AbortSignal;
};

const ENDPOINT: Record<string, { url: string; model: string }> = {
  groq: { url: "https://api.groq.com/openai/v1/chat/completions", model: "openai/gpt-oss-120b" },
  openrouter: { url: "https://openrouter.ai/api/v1/chat/completions", model: "openai/gpt-4o-mini" },
  openai: { url: "https://api.openai.com/v1/chat/completions", model: "gpt-4o-mini" },
  anthropic: { url: "https://api.anthropic.com/v1/messages", model: "claude-3-5-haiku-latest" },
};

async function decryptKey(row: Pick<ApiKeyRow, "key_ciphertext">): Promise<string | null> {
  try {
    return decryptSecret(row.key_ciphertext);
  } catch {
    return null;
  }
}

async function log(
  admin: Admin,
  row: import("@/server/db/server-db.types").DB3Database["public"]["Tables"]["llm_requests"]["Insert"],
) {
  await admin.from("llm_requests").insert(row);
}

const AUTOMATION_SCOPE: Record<string, string> = {
  ai_receptionist: "ai_receptionist",
  kb_support: "workflow_automation",
  lead_capture: "ai_sales_agent",
  messaging_ai: "message_ai",
  website_assistant: "website_assistant",
};

async function loadKeys(o: Opts, admin: Admin): Promise<ApiKeyRow[]> {
  if (o.automationId) {
    const { data: automation, error: automationError } = await db2Admin
      .from("client_automations")
      .select("automation_type,product_type")
      .eq("id", o.automationId)
      .maybeSingle();
    if (automationError)
      throw new Error(`Automation key scope lookup failed: ${automationError.message}`);
    const kind = String(automation?.automation_type || automation?.product_type || "");
    const scope = AUTOMATION_SCOPE[kind];
    if (!scope) return [];

    let poolQuery = db2Admin
      .from("automation_key_pools")
      .select(
        "id,provider,llm_provider,label,key_ciphertext,model,priority,cooldown_until,uses,failures,enabled",
      )
      .eq("scope", scope)
      .eq("provider", "llm")
      .eq("enabled", true);
    if (o.provider) poolQuery = poolQuery.eq("llm_provider", o.provider);
    if (o.keyLabel) poolQuery = poolQuery.eq("label", o.keyLabel);
    const { data: poolRows, error } = await poolQuery.order("priority", { ascending: true });
    if (error) throw new Error(`Automation LLM pool lookup failed: ${error.message}`);

    if (keySourceForRequest(o.automationId, true, Boolean(poolRows?.length)) !== "automation") {
      return [];
    }
    return (poolRows ?? []).map((row) => ({
      id: row.id,
      provider_key: String(row.llm_provider ?? "openai"),
      label: row.label,
      key_ciphertext: row.key_ciphertext,
      model: row.model,
      cooldown_until: row.cooldown_until,
      request_count: Number(row.uses ?? 0),
      error_count: Number(row.failures ?? 0),
      priority: Number(row.priority ?? 100),
      source: "db2" as const,
    }));
  }

  // Platform/admin requests without an automation ID may use the central DB3 pool.
  let query = admin
    .from("llm_api_keys")
    .select(
      "id,provider_key,label,key_ciphertext,model,cooldown_until,request_count,error_count,priority,is_active",
    )
    .eq("is_active", true);
  if (o.provider) query = query.eq("provider_key", o.provider);
  if (o.keyLabel) query = query.eq("label", o.keyLabel);
  const { data, error } = await query.order("priority", { ascending: true });
  if (error) throw new Error(`Central LLM key lookup failed: ${error.message}`);
  return (data ?? []).map((row) => ({ ...row, source: "db3" as const })) as ApiKeyRow[];
}
type CounterRpcClient = {
  rpc(name: string, args: Record<string, unknown>): Promise<{ error: { message: string } | null }>;
};

async function runCounterRpc(client: unknown, name: string, args: Record<string, unknown>) {
  try {
    const { error } = await (client as CounterRpcClient).rpc(name, args);
    if (error) console.error(`API-key counter update failed: ${error.message}`);
  } catch (error) {
    // Counter telemetry must never interrupt a successful provider response or block failover.
    console.error("API-key counter update failed", error);
  }
}

async function recordKeySuccess(admin: Admin, key: ApiKeyRow) {
  if (key.source === "db2") {
    await runCounterRpc(db2Admin, "record_automation_key_pool_attempt", {
      p_key_id: key.id,
      p_success: true,
    });
  } else {
    await runCounterRpc(admin, "record_llm_api_key_attempt", {
      p_key_id: key.id,
      p_success: true,
    });
  }
}

async function recordKeyFailure(admin: Admin, key: ApiKeyRow, detail: string, cooldownMs: number) {
  const cooldown_until = new Date(Date.now() + cooldownMs).toISOString();
  if (key.source === "db2") {
    await runCounterRpc(db2Admin, "record_automation_key_pool_attempt", {
      p_key_id: key.id,
      p_success: false,
      p_cooldown_until: cooldown_until,
    });
  } else {
    await runCounterRpc(admin, "record_llm_api_key_attempt", {
      p_key_id: key.id,
      p_success: false,
      p_cooldown_until: cooldown_until,
      p_error: detail.slice(0, 500),
    });
  }
}

function requestSignal(signal?: AbortSignal): AbortSignal {
  const timeout = AbortSignal.timeout(25_000);
  return signal ? AbortSignal.any([signal, timeout]) : timeout;
}

async function requestProvider(
  provider: string,
  key: string,
  model: string,
  messages: ChatMsg[],
  o: Opts,
) {
  if (provider === "anthropic") {
    const system = messages.find((m) => m.role === "system")?.content ?? "";
    const bodyMessages = messages.filter((m) => m.role !== "system");
    const res = await fetch(ENDPOINT[provider]!.url, {
      method: "POST",
      headers: {
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        max_tokens: o.maxTokens ?? 600,
        temperature: o.temperature ?? 0.4,
        system,
        messages: bodyMessages,
      }),
      signal: requestSignal(o.signal),
    });
    const j = await res.json().catch(() => ({}) as unknown);
    return {
      res,
      reply: String(j?.content?.[0]?.text ?? "").trim(),
      tin: Number(j?.usage?.input_tokens ?? 0),
      tout: Number(j?.usage?.output_tokens ?? 0),
    };
  }
  const res = await fetch(ENDPOINT[provider]!.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: o.maxTokens ?? 600,
      temperature: o.temperature ?? 0.4,
      ...(o.jsonMode ? { response_format: { type: "json_object" } } : {}),
    }),
    signal: AbortSignal.timeout(25_000),
  });
  const j = await res.json().catch(() => ({}) as unknown);
  return {
    res,
    reply: String(j?.choices?.[0]?.message?.content ?? "").trim(),
    tin: Number(j?.usage?.prompt_tokens ?? 0),
    tout: Number(j?.usage?.completion_tokens ?? 0),
  };
}

export async function routeChat(
  messages: ChatMsg[],
  o: Opts = {},
  admin: Admin = db3Admin,
): Promise<RouteResult | null> {
  const data = await loadKeys(o, admin);
  const now = Date.now();
  const eligible = data.filter(
    (k) => !k.cooldown_until || new Date(k.cooldown_until).getTime() < now,
  );
  const keys = orderKeys(
    eligible as unknown as PoolKey[],
    o.pool ?? null,
  ) as unknown as ApiKeyRow[];

  for (const k of keys) {
    const provider = String(k.provider_key);
    const ep = ENDPOINT[provider];
    if (!ep) continue;
    const secret = await decryptKey(k);
    if (!secret) continue;
    const model = String(
      o.model?.trim() || modelFor(o.pool ?? null, provider) || k.model || ep.model,
    );
    const t0 = Date.now();
    try {
      const result = await requestProvider(provider, secret, model, messages, o);
      const latency = Date.now() - t0;
      if (result.res.ok && result.reply) {
        try {
          await recordKeySuccess(admin, k);
        } catch (e) {
          console.error("llm key usage update failed", e);
        }
        try {
          await log(admin, {
            client_id: o.clientId ?? null,
            automation_id: o.automationId ?? null,
            key_id: k.id,
            provider_key: provider,
            model,
            status: "success",
            http_status: result.res.status,
            latency_ms: latency,
            tokens_in: result.tin,
            tokens_out: result.tout,
          });
        } catch (e) {
          console.error("llm success log failed", e);
        }
        return {
          reply: result.reply,
          provider,
          model,
          tokensIn: result.tin,
          tokensOut: result.tout,
        };
      }
      const errText = JSON.stringify(result.res.ok ? {} : result.reply || {}).slice(0, 500);
      try {
        await log(admin, {
          client_id: o.clientId ?? null,
          automation_id: o.automationId ?? null,
          key_id: k.id,
          provider_key: provider,
          model,
          status: "error",
          http_status: result.res.status,
          latency_ms: latency,
          error: errText,
        });
      } catch (e) {
        console.error("llm error log failed", e);
      }
      try {
        await recordKeyFailure(
          admin,
          k,
          `${result.res.status} ${errText}`,
          result.res.status === 429 ? 60_000 : 300_000,
        );
      } catch (e) {
        console.error("llm key cooldown update failed", e);
      }
    } catch (e) {
      if (o.signal?.aborted) throw e;
      const latency = Date.now() - t0;
      const error = String(e).slice(0, 500);
      try {
        await log(admin, {
          client_id: o.clientId ?? null,
          automation_id: o.automationId ?? null,
          key_id: k.id,
          provider_key: provider,
          model,
          status: "error",
          http_status: 0,
          latency_ms: latency,
          error,
        });
      } catch (logError) {
        console.error("llm exception log failed", logError);
      }
      try {
        await recordKeyFailure(admin, k, error, 300_000);
      } catch (updateError) {
        console.error("llm exception cooldown update failed", updateError);
      }
    }
  }
  return null;
}

type StreamUsage = { text: string; tokensIn: number; tokensOut: number };

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

async function consumeProviderStream(
  response: Response,
  provider: string,
  onDelta: (delta: string) => void,
  signal?: AbortSignal,
): Promise<StreamUsage> {
  if (!response.body) throw new Error("Provider returned no streaming body.");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  let tokensIn = 0;
  let tokensOut = 0;

  const line = (raw: string) => {
    const value = raw.trim();
    if (!value.startsWith("data:")) return;
    const data = value.slice(5).trim();
    if (!data || data === "[DONE]") return;
    let parsed: unknown;
    try {
      parsed = JSON.parse(data) as unknown;
    } catch {
      return;
    }
    const payload = asRecord(parsed);
    const rawError = payload["error"];
    const errorObject = asRecord(rawError);
    if (payload["type"] === "error" || rawError) {
      const message =
        typeof rawError === "string" ? rawError : (errorObject["message"] ?? payload["message"]);
      throw new Error(String(message ?? "Provider stream failed."));
    }
    const usage = asRecord(payload["usage"]);
    const message = asRecord(payload["message"]);
    const messageUsage = asRecord(message["usage"]);
    const inputCount = Number(
      usage["prompt_tokens"] ?? usage["input_tokens"] ?? messageUsage["input_tokens"] ?? 0,
    );
    const outputCount = Number(
      usage["completion_tokens"] ?? usage["output_tokens"] ?? messageUsage["output_tokens"] ?? 0,
    );
    if (Number.isFinite(inputCount)) tokensIn = Math.max(tokensIn, inputCount);
    if (Number.isFinite(outputCount)) tokensOut = Math.max(tokensOut, outputCount);

    let delta: unknown = "";
    if (provider === "anthropic") {
      const deltaRecord = asRecord(payload["delta"]);
      if (payload["type"] === "content_block_delta" && deltaRecord["type"] === "text_delta") {
        delta = deltaRecord["text"];
      }
    } else {
      const choices = Array.isArray(payload["choices"]) ? payload["choices"] : [];
      const choice = asRecord(choices[0]);
      const deltaRecord = asRecord(choice["delta"]);
      delta = deltaRecord["content"] ?? "";
    }
    if (typeof delta === "string" && delta) {
      text += delta;
      onDelta(delta);
    } else if (Array.isArray(delta)) {
      for (const item of delta) {
        const part = asRecord(item);
        const partText = part["text"];
        if (typeof partText === "string" && partText) {
          text += partText;
          onDelta(partText);
        }
      }
    }
  };

  try {
    while (true) {
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      const next = await reader.read();
      buffer += decoder.decode(next.value, { stream: !next.done });
      let newline = buffer.indexOf("\n");
      while (newline >= 0) {
        const current = buffer.slice(0, newline).replace(/\r$/, "");
        buffer = buffer.slice(newline + 1);
        line(current);
        newline = buffer.indexOf("\n");
      }
      if (next.done) break;
    }
    if (buffer.trim()) line(buffer.replace(/\r$/, ""));
    return { text, tokensIn, tokensOut };
  } finally {
    if (signal?.aborted) await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}

/**
 * Streams a plain-text final response through the same automation-scoped or platform key pool used by routeChat.
 * Provider failover is allowed only before visible output, so text from two models is never mixed.
 */
export async function routeChatStream(
  messages: ChatMsg[],
  o: Opts = {},
  onDelta: (delta: string) => void,
  admin: Admin = db3Admin,
): Promise<RouteResult | null> {
  const data = await loadKeys(o, admin);
  const now = Date.now();
  const eligible = data.filter(
    (k) => !k.cooldown_until || new Date(k.cooldown_until).getTime() < now,
  );
  const keys = orderKeys(
    eligible as unknown as PoolKey[],
    o.pool ?? null,
  ) as unknown as ApiKeyRow[];
  let emitted = false;

  for (const keyRow of keys) {
    const provider = String(keyRow.provider_key);
    const endpoint = ENDPOINT[provider];
    if (!endpoint) continue;
    const secret = await decryptKey(keyRow);
    if (!secret) continue;
    const model = String(
      o.model?.trim() || modelFor(o.pool ?? null, provider) || keyRow.model || endpoint.model,
    );
    const started = Date.now();
    let status = 0;
    try {
      const isAnthropic = provider === "anthropic";
      const system = messages
        .filter((m) => m.role === "system")
        .map((m) => m.content)
        .join("\n\n");
      const bodyMessages = messages.filter((m) => m.role !== "system");
      const response = await fetch(endpoint.url, {
        method: "POST",
        headers: isAnthropic
          ? {
              "x-api-key": secret,
              "anthropic-version": "2023-06-01",
              "Content-Type": "application/json",
              Accept: "text/event-stream",
            }
          : {
              Authorization: `Bearer ${secret}`,
              "Content-Type": "application/json",
              Accept: "text/event-stream",
            },
        body: JSON.stringify(
          isAnthropic
            ? {
                model,
                max_tokens: o.maxTokens ?? 1200,
                temperature: o.temperature ?? 0.2,
                system,
                messages: bodyMessages,
                stream: true,
              }
            : {
                model,
                messages,
                max_tokens: o.maxTokens ?? 1200,
                temperature: o.temperature ?? 0.2,
                stream: true,
              },
        ),
        signal: requestSignal(o.signal),
      });
      status = response.status;
      if (!response.ok) {
        const details = (await response.text().catch(() => "")).slice(0, 400);
        throw new Error(`Provider HTTP ${response.status}: ${details}`);
      }
      const streamed = await consumeProviderStream(
        response,
        provider,
        (delta) => {
          emitted = true;
          onDelta(delta);
        },
        o.signal,
      );
      if (!streamed.text.trim()) throw new Error("Provider returned an empty stream.");
      try {
        await recordKeySuccess(admin, keyRow);
      } catch (e) {
        console.error("llm streamed key usage update failed", e);
      }
      try {
        await log(admin, {
          client_id: o.clientId ?? null,
          automation_id: o.automationId ?? null,
          key_id: keyRow.id,
          provider_key: provider,
          model,
          status: "success",
          http_status: status || 200,
          latency_ms: Date.now() - started,
          tokens_in: streamed.tokensIn,
          tokens_out: streamed.tokensOut || Math.ceil(streamed.text.length / 4),
        });
      } catch (e) {
        console.error("llm streamed success log failed", e);
      }
      return {
        reply: streamed.text,
        provider,
        model,
        tokensIn: streamed.tokensIn,
        tokensOut: streamed.tokensOut || Math.ceil(streamed.text.length / 4),
      };
    } catch (error) {
      if (o.signal?.aborted) throw error;
      const detail = String(error).slice(0, 500);
      try {
        await log(admin, {
          client_id: o.clientId ?? null,
          automation_id: o.automationId ?? null,
          key_id: keyRow.id,
          provider_key: provider,
          model,
          status: "error",
          http_status: status,
          latency_ms: Date.now() - started,
          error: detail,
        });
      } catch (logError) {
        console.error("llm streamed error log failed", logError);
      }
      try {
        await recordKeyFailure(admin, keyRow, detail, status === 429 ? 60_000 : 300_000);
      } catch (updateError) {
        console.error("llm streamed cooldown update failed", updateError);
      }
      if (emitted) throw error;
    }
  }
  return null;
}
