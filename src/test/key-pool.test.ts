import { describe, expect, it } from "vitest";
import { classifyStatus, orderPool, runWithPool, type PoolKeyState } from "@/lib/key-pool";
import {
  AUTOMATION_SUITE,
  RECEPTIONIST_SERVICES,
  WEBSITE_ASSISTANT_POOLS,
  readyServices,
} from "@/lib/automation-suite";
import { markdownToEmailHtml } from "@/lib/markdown-email";
import { keySourceForRequest } from "@/lib/provider-pool";

const key = (id: string, extra: Partial<PoolKeyState> = {}): PoolKeyState => ({
  id,
  label: id,
  enabled: true,
  cooldownUntil: 0,
  uses: 0,
  failures: 0,
  ...extra,
});

describe("key pool", () => {
  it("keeps automation requests isolated from the central key pool", () => {
    expect(keySourceForRequest(undefined, false, false)).toBe("central");
    expect(keySourceForRequest("automation-1", true, true)).toBe("automation");
    expect(keySourceForRequest("automation-1", true, false)).toBe("none");
    expect(keySourceForRequest("automation-1", false, true)).toBe("none");
  });

  it("classifies limits and auth errors", () => {
    expect(classifyStatus(429)).toBe("limit");
    expect(classifyStatus(401)).toBe("auth");
    expect(classifyStatus(503)).toBe("transient");
    expect(classifyStatus(200)).toBe("ok");
  });

  it("orders healthy least-used first and skips disabled", () => {
    const o = orderPool(
      [
        key("a", { uses: 5 }),
        key("b", { uses: 1 }),
        key("c", { enabled: false }),
        key("d", { cooldownUntil: 999 }),
      ],
      10,
    );
    expect(o.map((k) => k.id)).toEqual(["b", "a", "d"]);
  });

  it("switches instantly on a limit and keeps the same conversation", async () => {
    const convo = [{ role: "user", content: "hi" }];
    const seen: unknown[] = [];
    const res = await runWithPool(
      [key("a"), key("b", { uses: 1 })],
      convo,
      async (id, p) => {
        seen.push(p);
        return id === "a" ? { ok: false, kind: "limit" } : { ok: true, value: "hello" };
      },
      () => 1000,
    );
    expect(res.value).toBe("hello");
    expect(res.usedKeyId).toBe("b");
    expect(seen.every((p) => p === convo)).toBe(true);
    expect(res.keys.find((k) => k.id === "a")!.cooldownUntil).toBeGreaterThan(1000);
  });

  it("stops on a fatal error and reports when all keys are exhausted", async () => {
    const fatal = await runWithPool([key("a"), key("b")], null, async () => ({
      ok: false,
      kind: "fatal",
    }));
    expect(fatal.attempts).toHaveLength(1);
    const all = await runWithPool([key("a"), key("b")], null, async () => ({
      ok: false,
      kind: "limit",
    }));
    expect(all.error).toMatch(/limit/);
  });
});

describe("automation suite", () => {
  it("has 4 automations and 6 receptionist capabilities", () => {
    expect(AUTOMATION_SUITE).toHaveLength(4);
    expect(RECEPTIONIST_SERVICES).toHaveLength(6);
    const rec = AUTOMATION_SUITE[0]!;
    expect(rec.pools).toEqual([
      { provider: "llm", label: "Language model API keys", maxKeys: 10 },
      { provider: "inworld", label: "Inworld voice API keys", maxKeys: 10 },
    ]);
  });
  it("maps the admin suite to executable products with independent LLM pools", () => {
    expect(AUTOMATION_SUITE.map((a) => a.scope)).toEqual([
      "ai_receptionist",
      "workflow_automation",
      "ai_sales_agent",
      "message_ai",
    ]);
    const expectedPools = [
      { provider: "llm", label: "Language model API keys", maxKeys: 10 },
      { provider: "inworld", label: "Inworld voice API keys", maxKeys: 10 },
    ];
    expect(AUTOMATION_SUITE.find((a) => a.scope === "message_ai")!.pools).toEqual(\n      expectedPools,\n    );
    expect(AUTOMATION_SUITE.find((a) => a.scope === "ai_sales_agent")!.pools).toEqual(\n      expectedPools,\n    );
    expect(AUTOMATION_SUITE.find((a) => a.scope === "workflow_automation")!.pools).toEqual(\n      expectedPools,\n    );
    expect(WEBSITE_ASSISTANT_POOLS).toContainEqual({
      provider: "llm",
      label: "Language model API keys",
      maxKeys: 10,
    });
    expect(WEBSITE_ASSISTANT_POOLS).toContainEqual({
      provider: "inworld",
      label: "Inworld voice API keys",
      maxKeys: 10,
    });
    expect(AUTOMATION_SUITE.find((a) => a.scope === "workflow_automation")!.title).toBe(
      "AI Customer Support Agent",
    );
  });
  it("flags services needing a phone line", () => {
    const s = readyServices(AUTOMATION_SUITE[0]!, new Set());
    expect(s.find((x) => x.id === "call_handling")!.missing).toEqual(["twilio"]);
    expect(s.find((x) => x.id === "faq")!.ready).toBe(true);
  });
});

describe("markdown email", () => {
  it("renders images, links and escapes html", () => {
    const html = markdownToEmailHtml(
      "# Hi\n**Bold** <script>\n\n![x](https://a.com/i.png)\n- [site](https://a.com)\n- [bad](javascript:alert(1))",
    );
    expect(html).toContain("<h1>Hi</h1>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain('<img src="https://a.com/i.png"');
    expect(html).toContain('<a href="https://a.com">site</a>');
    expect(html).not.toContain("javascript:");
  });
});
