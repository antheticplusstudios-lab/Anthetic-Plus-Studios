import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  BadgeCheck,
  BookOpen,
  Database,
  GitBranch,
  MessagesSquare,
  PhoneCall,
  ShieldCheck,
  Target,
  UserCheck,
} from "lucide-react";
import { getSystemStatus } from "@/lib/status.functions";
import { isListedProduct } from "@/lib/storefront";
import { useT } from "@/lib/i18n";
import MagicBento from "@/components/MagicBento";
import CardSwap from "@/components/CardSwap";

const SYSTEMS = [
  {
    slug: "voice-sms-receptionist",
    icon: PhoneCall,
    name: "Voice & SMS Receptionist",
    description: [
      "Answer calls and texts, book appointments and send complex requests to your team.",
      "কল ও মেসেজের উত্তর, অ্যাপয়েন্টমেন্ট বুকিং এবং জটিল অনুরোধ টিমের কাছে পাঠায়.",
    ],
    flow: [
      ["Answers calls", "কল ধরে"],
      ["Texts back", "এসএমএস পাঠায়"],
      ["Books", "বুক করে"],
      ["Escalates", "হস্তান্তর করে"],
    ],
  },
  {
    slug: "lead-capture-qualifier",
    icon: Target,
    name: "Lead Capture & Qualifier",
    description: [
      "Collect contact details, understand buying intent and route qualified prospects for follow-up.",
      "যোগাযোগের তথ্য সংগ্রহ, ক্রয়ের আগ্রহ যাচাই এবং সম্ভাব্য গ্রাহকদের ফলো-আপে পাঠায়.",
    ],
    flow: [
      ["Captures", "তথ্য নেয়"],
      ["Qualifies", "যাচাই করে"],
      ["Scores", "স্কোর দেয়"],
      ["Routes", "রাউট করে"],
    ],
  },
  {
    slug: "knowledge-base-support",
    icon: BookOpen,
    name: "Knowledge Base Support",
    description: [
      "Give customers accurate answers from your approved business documents and policies.",
      "আপনার অনুমোদিত ব্যবসায়িক ডকুমেন্ট ও নীতিমালা থেকে সঠিক উত্তর দেয়.",
    ],
    flow: [
      ["Learns your docs", "ডকস শেখে"],
      ["Answers", "উত্তর দেয়"],
      ["Cites", "সূত্র দেয়"],
      ["Hands off", "হস্তান্তর করে"],
    ],
  },
  {
    slug: "social-dm-assistant",
    icon: MessagesSquare,
    name: "Social DM Assistant",
    description: [
      "Reply to social messages, qualify enquiries and keep conversations moving.",
      "সোশ্যাল মেসেজের উত্তর, অনুসন্ধান যাচাই এবং কথোপকথন সচল রাখে.",
    ],
    flow: [
      ["Handles DMs", "ডিএম সামলায়"],
      ["Answers", "উত্তর দেয়"],
      ["Qualifies", "যাচাই করে"],
      ["Routes", "রাউট করে"],
    ],
  },
] as const;

export function FourSystems() {
  const t = useT();
  // Public marketing pages must not call the authenticated pricing endpoint.
  // All four catalog products stay discoverable; checkout verifies live plans after sign-in.
  const systems = SYSTEMS.filter((system) => isListedProduct(system.slug));
  return (
    <section className="py-16 sm:py-20">
      <div className="container-page">
        <span className="eyebrow">{t("Products", "প্রোডাক্ট")}</span>
        <h2 className="h-section mt-4 max-w-3xl">
          {t(
            "Focused systems. Each runs on its own. Together they cover your front desk.",
            "নির্দিষ্ট সিস্টেম। প্রতিটি নিজে চলে। একসাথে পুরো ফ্রন্ট ডেস্ক সামলায়।",
          )}
        </h2>
        <p className="lead mt-4 max-w-2xl">
          {t(
            "We don't sell a generic chatbot. Each system is configured for one job, monitored while it runs, and hands off to your team when a person is needed.",
            "আমরা সাধারণ চ্যাটবট বিক্রি করি না। প্রতিটি সিস্টেম একটি কাজের জন্য কনফিগার করা, চলার সময় মনিটর করা, এবং প্রয়োজনে আপনার টিমে হস্তান্তর করে।",
          )}
        </p>
        <div className="mt-10">
          <CardSwap
            theme="dark"
            delay={4600}
            items={systems.map((s) => ({
              title: s.name,
              description: t(s.description[0], s.description[1]),
              icon: <s.icon className="size-6" aria-hidden="true" />,
              href: `/automations/${s.slug}`,
              features: s.flow.map(([en, bn]) => t(en, bn)),
            }))}
          />
        </div>
      </div>
    </section>
  );
}

const JOURNEY = [
  ["Discover", "খুঁজে দেখুন"],
  ["Choose automation", "অটোমেশন বাছুন"],
  ["Configure", "কনফিগার করুন"],
  ["Verify payment", "পেমেন্ট যাচাই"],
  ["Activate", "চালু করুন"],
  ["Monitor", "মনিটর করুন"],
] as const;

export function JourneySection() {
  const t = useT();
  return (
    <section className="bg-surface py-16 sm:py-20">
      <div className="container-page">
        <div className="max-w-3xl">
          <span className="eyebrow">
            {t("Always on, wherever your customers are", "গ্রাহক যেখানেই থাকুন, সবসময় চালু")}
          </span>
          <h2 className="h-section mt-4">
            {t(
              "From first visit to a monitored system",
              "প্রথম ভিজিট থেকে মনিটর করা সিস্টেম পর্যন্ত",
            )}
          </h2>
          <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {JOURNEY.map(([je, jb], i) => (
              <li key={je} className="flex items-center gap-4 surface-card p-4">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-primary/40 text-sm font-bold text-primary">
                  {i + 1}
                </span>
                <span className="font-semibold">{t(je, jb)}</span>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-muted-foreground">
            {t(
              "Payment is checked by a person, not assumed. Your system goes through testing before it is switched on.",
              "পেমেন্ট একজন মানুষ যাচাই করেন, ধরে নেওয়া হয় না। চালুর আগে আপনার সিস্টেম পরীক্ষা করা হয়।",
            )}
          </p>
        </div>
      </div>
    </section>
  );
}

const WHY: { icon: typeof Activity; t: [string, string]; b: [string, string] }[] = [
  {
    icon: Activity,
    t: ["Real deployments, real state", "আসল ডিপ্লয়মেন্ট, আসল অবস্থা"],
    b: [
      "Every system has a live status: testing, active, paused or expired. You see the same state our team sees.",
      "প্রতিটি সিস্টেমের লাইভ স্ট্যাটাস আছে: টেস্টিং, সক্রিয়, বিরতি বা মেয়াদোত্তীর্ণ। আমাদের টিম যা দেখে আপনিও তা-ই দেখেন।",
    ],
  },
  {
    icon: GitBranch,
    t: ["AI provider failover", "AI প্রোভাইডার ফেইলওভার"],
    b: [
      "Requests rotate across several AI providers. If one fails, the next takes over automatically.",
      "অনুরোধগুলো কয়েকটি AI প্রোভাইডারে ঘোরে। একটি ব্যর্থ হলে পরেরটি স্বয়ংক্রিয়ভাবে দায়িত্ব নেয়।",
    ],
  },
  {
    icon: ShieldCheck,
    t: ["Locked to your domain", "আপনার ডোমেইনে লক"],
    b: [
      "Each deployment is tied to your website and kept separate from every other client.",
      "প্রতিটি ডিপ্লয়মেন্ট আপনার ওয়েবসাইটে আবদ্ধ এবং অন্য সব ক্লায়েন্ট থেকে আলাদা।",
    ],
  },
  {
    icon: UserCheck,
    t: ["Human verification & handoff", "মানুষের যাচাই ও হস্তান্তর"],
    b: [
      "People check payments, and your team gets the conversation when the AI shouldn't answer.",
      "মানুষ পেমেন্ট যাচাই করেন, আর AI-এর উত্তর দেওয়া উচিত না হলে কথোপকথন আপনার টিম পায়।",
    ],
  },
  {
    icon: Database,
    t: ["Separated data", "আলাদা ডেটা"],
    b: [
      "Identity, billing, AI and customer conversations live in four separate databases.",
      "পরিচয়, বিলিং, AI ও গ্রাহক কথোপকথন চারটি আলাদা ডাটাবেসে থাকে।",
    ],
  },
  {
    icon: BadgeCheck,
    t: ["Transparent billing & analytics", "স্বচ্ছ বিলিং ও অ্যানালিটিক্স"],
    b: [
      "Clear expiry dates, no hidden renewals, and real counts of runs, leads and conversations.",
      "স্পষ্ট মেয়াদ, লুকানো নবায়ন নেই, এবং রান, লিড ও কথোপকথনের আসল হিসাব।",
    ],
  },
];

export function WhyAnthetic() {
  const t = useT();
  return (
    <section className="py-16 sm:py-20">
      <div className="container-page">
        <span className="eyebrow">{t("Why Autumic?", "কেন Autumic?")}</span>
        <h2 className="h-section mt-4 max-w-3xl">
          {t("Built like infrastructure, not a widget.", "উইজেট নয়, অবকাঠামোর মতো তৈরি।")}
        </h2>
        <div className="mt-10">
          <MagicBento
            columns={3}
            rowHeight={190}
            gap={16}
            radius={22}
            theme="light"
            glowColor="#8b5cf6"
            enableBorderGlow
            enableSpotlight
            spotlightRadius={280}
            enableTilt
            clickEffect
            items={WHY.map((w) => ({
              id: w.t[0],
              label: t("Platform advantage", "প্ল্যাটফর্মের সুবিধা"),
              title: t(w.t[0], w.t[1]),
              description: t(w.b[0], w.b[1]),
              icon: <w.icon aria-hidden="true" />,
            }))}
          />
        </div>
      </div>
    </section>
  );
}

const LAYERS = [
  { key: "db1", label: "Identity", bn: "পরিচয়" },
  { key: "db2", label: "Billing & deployments", bn: "বিলিং ও ডিপ্লয়মেন্ট" },
  { key: "db3", label: "AI", bn: "AI" },
  { key: "db4", label: "CRM & execution", bn: "CRM ও এক্সিকিউশন" },
] as const;

/** Readiness report backed by the live status check. Shows only up/down + latency — never secrets. */
export function ReadinessReport() {
  const t = useT();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["public-status"],
    queryFn: () => getSystemStatus(),
    staleTime: 60_000,
    retry: false,
  });
  const cell = (ok: boolean | undefined, sub?: string) => (
    <span
      className={`text-xs font-semibold ${ok ? "text-success" : ok === false ? "text-destructive" : "text-muted-foreground"}`}
    >
      {isLoading
        ? t("Checking…", "যাচাই হচ্ছে…")
        : isError || ok === undefined
          ? t("Unavailable", "পাওয়া যাচ্ছে না")
          : ok
            ? t("Operational", "সচল")
            : t("Degraded", "সমস্যাযুক্ত")}
      {sub && ok ? <span className="ml-1 font-normal text-muted-foreground">{sub}</span> : null}
    </span>
  );
  return (
    <section className="px-4 pb-20 sm:px-6 sm:pb-24">
      <div className="mx-auto max-w-4xl surface-card p-6 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-extrabold">
            {t("Live readiness report", "লাইভ রেডিনেস রিপোর্ট")}
          </h2>
          <span className="text-xs text-muted-foreground">
            {data
              ? `${t("Checked", "যাচাই")} ${new Date(data.checkedAt).toLocaleTimeString()}`
              : ""}
          </span>
        </div>
        <ul className="mt-6 divide-y divide-border">
          {LAYERS.map((l) => {
            const d = data?.database.domains[l.key];
            return (
              <li key={l.key} className="flex items-center justify-between py-3 text-sm">
                <span className="font-semibold">{t(l.label, l.bn)}</span>
                {cell(d?.ok, d ? `${d.latencyMs} ms` : undefined)}
              </li>
            );
          })}
          <li className="flex items-center justify-between py-3 text-sm">
            <span className="font-semibold">
              {t("AI provider failover", "AI প্রোভাইডার ফেইলওভার")}
            </span>
            {cell(data?.inference.ok)}
          </li>
          <li className="flex items-center justify-between py-3 text-sm">
            <span className="font-semibold">
              {t("Monitoring & execution API", "মনিটরিং ও এক্সিকিউশন API")}
            </span>
            {cell(data?.api.ok)}
          </li>
        </ul>
        <p className="mt-4 text-xs text-muted-foreground">
          {t(
            "Results come from a live check each time this page loads.",
            "প্রতিবার পেজ লোড হলে লাইভ চেক থেকে ফলাফল আসে।",
          )}{" "}
          <Link to="/status" className="underline">
            {t("Full status", "সম্পূর্ণ স্ট্যাটাস")}
          </Link>
        </p>
      </div>
    </section>
  );
}
