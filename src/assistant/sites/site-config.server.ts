/**
 * Per-site Web Assistant configuration, stored in the existing DB1
 * `platform_settings` table under one key per site
 * (`web_assistant_site:<siteId>`). No schema change is needed and each site's
 * row is read/written in isolation.
 */
import { db1Admin } from "@/server/db/clients.server";
import { SITES, SITE_TOOL_CATALOG, type SiteId } from "./site-registry";
import type {
  KnowledgeItem,
  KnowledgeSource,
  SiteConfig,
  SitePublicConfig,
} from "./site-config.types";

const keyFor = (id: SiteId) => `web_assistant_site:${id}`;

const DEFAULTS: Record<SiteId, SiteConfig> = {
  antheticplus: {
    enabled: true,
    voiceEnabled: true,
    displayName: "Autumic Copilot",
    persona: "A friendly, precise product guide for Autumic.",
    tone: "Warm, concise, confident. Plain language.",
    welcomeMessage:
      "Hi! I'm Autumic Copilot. I can explain our AI automation services and help you book a free consultation.",
    instructions:
      "You are the private Autumic Copilot. Stay strictly inside the Autumic context selected for this request. Never mix another website, tenant, customer, friend, administrator, or unrelated account into this conversation. For signed-in users, use live account tools for account facts and explain the exact dashboard area that can help. Never claim an email or other action happened unless its confirmed tool result says it did.",
    businessInfo:
      "Autumic is an AI automation company serving Bangladesh and international markets. We build AI Receptionists, Workflow Automation, AI Lead Capture & Qualification, AI Customer Support and Social Messaging, WhatsApp AI automation, lead follow-up, appointment booking, email automation and custom workflows. We work with real estate, healthcare, ecommerce, education, hotels, finance and professional services. Packages are custom-scoped; public fixed pricing is not available. The primary next step is a free consultation at /contact. Contact: info@autumic.com, +880 1915-349394, Baridhara, Dhaka-1212, Bangladesh.",
    services: `AI Receptionist
Workflow Automation
AI Lead Capture & Qualifier
AI Customer Support Agent
Social & Messaging AI
WhatsApp AI Automation
Lead Follow-up
Appointment Booking
Email Automation
Custom Business Workflows`,
    products: `voice-sms-receptionist
lead-capture-qualifier
knowledge-base-support
social-dm-assistant`,
    faqs: "",
    terminology: "",
    policies: "",
    contact: "General support: info@autumic.com",
    hours: "",
    branding: { primary: "#f5f5f5", accent: "#a3a3a3", position: "right" },
    voice: { lang: "en-US", rate: 1, pitch: 1 },
    allowedTools: SITE_TOOL_CATALOG.filter((t) => t.name !== "get_pricing").map((t) => t.name),
    emailEnabled: true,
    limits: { maxMessageChars: 1200, maxTurnsPerConversation: 40 },
    extraDomains: [],
    analyticsEnabled: true,
    discovery: { enabled: false, refreshHours: 168 },
    knowledge: [],
    sources: [],
  },
  "ny-partners": {
    // Off until an admin saves verified details and an allowed domain.
    enabled: false,
    voiceEnabled: true,
    displayName: "NY Partners Assistant",
    persona: "A helpful, professional assistant for NY Partners.",
    tone: "Warm, clear, professional, and concise.",
    welcomeMessage: "Hi! I'm the NY Partners assistant. How can I help you today?",
    instructions:
      "Answer only from NY Partners' approved information and configured tools. Never claim a booking, payment, message, or other action has completed unless a trusted tool confirms it. Ask for clarification when necessary and hand off when information is missing.",
    businessInfo:
      "Configure NY Partners' verified business information before enabling production traffic.",
    services: "",
    products: "",
    faqs: "",
    terminology: "",
    policies: "",
    contact: "",
    hours: "",
    branding: { primary: "#7c5cff", accent: "#22d3ee", position: "right" as const },
    voice: { lang: "en-US", rate: 1, pitch: 1 },
    // Partner agents start with knowledge search only. No Autumic account or admin tools.
    allowedTools: ["search_site_knowledge"],
    emailEnabled: false,
    limits: { maxMessageChars: 1200, maxTurnsPerConversation: 40 },
    extraDomains: [],
    analyticsEnabled: true,
    discovery: { enabled: false, refreshHours: 168 },
    knowledge: [],
    sources: [],
  },
};

const rec = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
const str = (v: unknown, fb: string, max = 8000) => (typeof v === "string" ? v.slice(0, max) : fb);
const bool = (v: unknown, fb: boolean) => (typeof v === "boolean" ? v : fb);
const num = (v: unknown, min: number, max: number, fb: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fb;
};
const color = (v: unknown, fb: string) =>
  typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : fb;

/** Normalizes stored JSON into a complete config. Unknown tools are dropped; first-party-only tools are stripped from non-first-party sites. */
export function normalizeConfig(id: SiteId, raw: unknown): SiteConfig {
  const d = DEFAULTS[id];
  const v = rec(raw);
  const b = rec(v["branding"]);
  const vo = rec(v["voice"]);
  const l = rec(v["limits"]);
  const di = rec(v["discovery"]);
  const known = new Set(
    SITE_TOOL_CATALOG.filter((t) => SITES[id].firstParty || !t.firstPartyOnly).map((t) => t.name),
  );
  const rawStoredTools = Array.isArray(v["allowedTools"])
    ? v["allowedTools"].filter((t): t is string => typeof t === "string")
    : d.allowedTools;
  const migratedTools = rawStoredTools.map((tool) => {
    if (tool === "get_subscriptions") return "get_subscription";
    if (tool === "platform_overview") return "get_platform_overview";
    return tool;
  });
  const storedTools = migratedTools.filter(
    (tool, index, all) =>
      known.has(tool) &&
      all.indexOf(tool) === index &&
      !(id === "antheticplus" && tool === "get_pricing"),
  );
  // This read-only guide is part of the first-party assistant's baseline support surface.
  // Add it to older stored configs without re-enabling any side-effecting capability.
  const tools =
    SITES[id].firstParty &&
    known.has("get_dashboard_guide") &&
    !storedTools.includes("get_dashboard_guide")
      ? [...storedTools, "get_dashboard_guide"]
      : storedTools;
  const siteText = (value: unknown, fallback: string, max: number) =>
    str(value, fallback, max)
      .replace(/AntheticPlus/gi, "Autumic")
      .replace(/antheticplusstudios@gmail.com/gi, "info@autumic.com")
      .replace(/AI Voice & SMS Receptionist/gi, "AI Receptionist")
      .replace(/AI Lead Capture & Smart Qualifier/gi, "AI Lead Capture & Qualifier")
      .replace(/AI Knowledge Base Support Agent/gi, "AI Customer Support Agent")
      .replace(/AI Social DM & Messaging Assistant/gi, "Social & Messaging AI")
      .replace(
        /Autumic Studios builds focused AI workforce systems for growing businesses\./gi,
        "Autumic is an AI automation company serving Bangladesh and international markets.",
      )
      .replace(
        /Visitors can explore automation products, create an account and order an automation; payment is manually verified\./gi,
        "Packages are custom-scoped; public fixed pricing is not available. Visitors can book a free consultation at /contact.",
      );
  return {
    enabled: bool(v["enabled"], d["enabled"]),
    voiceEnabled: bool(v["voiceEnabled"], d["voiceEnabled"]),
    displayName:
      id === "antheticplus"
        ? siteText(v["displayName"], d["displayName"], 80) || d["displayName"]
        : str(v["displayName"], d["displayName"], 80) || d["displayName"],
    persona:
      id === "antheticplus"
        ? siteText(v["persona"], d["persona"], 2000)
        : str(v["persona"], d["persona"], 2000),
    tone:
      id === "antheticplus"
        ? siteText(v["tone"], d["tone"], 1000)
        : str(v["tone"], d["tone"], 1000),
    welcomeMessage:
      id === "antheticplus"
        ? siteText(v["welcomeMessage"], d["welcomeMessage"], 600) || d["welcomeMessage"]
        : str(v["welcomeMessage"], d["welcomeMessage"], 600) || d["welcomeMessage"],
    instructions:
      id === "antheticplus"
        ? siteText(v["instructions"], d["instructions"], 6000)
        : str(v["instructions"], d["instructions"], 6000),
    businessInfo:
      id === "antheticplus"
        ? siteText(v["businessInfo"], d["businessInfo"], 8000)
        : str(v["businessInfo"], d["businessInfo"], 8000),
    services:
      id === "antheticplus"
        ? siteText(v["services"], d["services"], 8000)
        : str(v["services"], d["services"], 8000),
    products: str(v["products"], d["products"], 8000),
    faqs:
      id === "antheticplus"
        ? siteText(v["faqs"], d["faqs"], 12000)
        : str(v["faqs"], d["faqs"], 12000),
    terminology:
      id === "antheticplus"
        ? siteText(v["terminology"], d["terminology"], 4000)
        : str(v["terminology"], d["terminology"], 4000),
    policies:
      id === "antheticplus"
        ? siteText(v["policies"], d["policies"], 8000)
        : str(v["policies"], d["policies"], 8000),
    contact:
      id === "antheticplus"
        ? siteText(v["contact"], d["contact"], 2000)
        : str(v["contact"], d["contact"], 2000),
    hours: str(v["hours"], d["hours"], 1000),
    branding: {
      primary: color(b["primary"], d.branding["primary"]),
      accent: color(b["accent"], d.branding["accent"]),
      position: b["position"] === "left" ? "left" : "right",
    },
    voice: {
      lang: str(vo["lang"], d.voice["lang"], 12) || "en-US",
      rate: num(vo["rate"], 0.5, 1.6, 1),
      pitch: num(vo["pitch"], 0.5, 1.6, 1),
    },
    allowedTools: tools,
    emailEnabled: SITES[id].firstParty ? bool(v["emailEnabled"], d["emailEnabled"]) : false,
    limits: {
      maxMessageChars: Math.round(
        num(l["maxMessageChars"], 100, 1200, d.limits["maxMessageChars"]),
      ),
      maxTurnsPerConversation: Math.round(
        num(l["maxTurnsPerConversation"], 4, 200, d.limits["maxTurnsPerConversation"]),
      ),
    },
    extraDomains: Array.isArray(v["extraDomains"])
      ? v["extraDomains"]
          .filter((x): x is string => typeof x === "string")
          .map((x) => x.trim().toLowerCase())
          .filter(Boolean)
          .slice(0, 10)
      : d.extraDomains,
    analyticsEnabled: bool(v["analyticsEnabled"], d["analyticsEnabled"]),
    discovery: {
      enabled: bool(di["enabled"], d.discovery["enabled"]),
      refreshHours: Math.round(num(di["refreshHours"], 6, 720, d.discovery["refreshHours"])),
    },
    knowledge: Array.isArray(v["knowledge"])
      ? (v["knowledge"] as KnowledgeItem[]).slice(0, 400)
      : d.knowledge,
    sources: Array.isArray(v["sources"])
      ? (v["sources"] as KnowledgeSource[]).slice(0, 50)
      : d["sources"],
  };
}

export async function loadSiteConfig(id: SiteId): Promise<SiteConfig> {
  const { data, error } = await db1Admin
    .from("platform_settings")
    .select("value")
    .eq("key", keyFor(id))
    .maybeSingle();
  if (error) throw new Error(`site config: ${error.message}`);
  return normalizeConfig(id, data?.value);
}

export type SiteSetupStatus = {
  saved: boolean;
  updatedAt: string | null;
  missing: string[];
};

/** Loads config plus whether a row really exists, so the UI never presents defaults as saved. */
export async function loadSiteConfigWithStatus(
  id: SiteId,
): Promise<{ config: SiteConfig; status: SiteSetupStatus }> {
  const { data, error } = await db1Admin
    .from("platform_settings")
    .select("value, updated_at")
    .eq("key", keyFor(id))
    .maybeSingle();
  if (error) throw new Error(`site config: ${error.message}`);
  const config = normalizeConfig(id, data?.value);
  return { config, status: setupStatus(id, config, !!data, data?.updated_at ?? null) };
}

export function setupStatus(
  id: SiteId,
  c: SiteConfig,
  saved: boolean,
  updatedAt: string | null,
): SiteSetupStatus {
  const missing: string[] = [];
  if (!saved) missing.push("Settings have never been saved");
  if (!SITES[id].firstParty) {
    if (SITES[id].domains.length + c.extraDomains.length === 0)
      missing.push("Allowed website domain");
    if (!c.businessInfo.trim() || c.businessInfo.startsWith("Configure "))
      missing.push("Verified business information");
    if (!c.contact.trim()) missing.push("Contact details");
  }
  return { saved, updatedAt, missing };
}

export async function saveSiteConfig(id: SiteId, next: SiteConfig): Promise<SiteConfig> {
  const clean = normalizeConfig(id, next);
  const { error } = await db1Admin
    .from("platform_settings")
    .upsert(
      { key: keyFor(id), value: clean, updated_at: new Date().toISOString() },
      { onConflict: "key" },
    );
  if (error) throw new Error(`site config save: ${error.message}`);
  return clean;
}

export function toPublicConfig(
  id: SiteId,
  c: SiteConfig,
  globalEnabled: boolean,
): SitePublicConfig {
  return {
    siteId: id,
    enabled: globalEnabled && c.enabled,
    voiceEnabled: c.voiceEnabled,
    displayName: c.displayName,
    welcomeMessage: c.welcomeMessage,
    branding: c.branding,
    voice: c.voice,
  };
}
