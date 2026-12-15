import { useT } from "@/lib/i18n";
import { createFileRoute } from "@tanstack/react-router";
import {
  Database,
  FileLock2,
  KeyRound,
  Lock,
  ScrollText,
  ServerCog,
  ShieldCheck,
  Users,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LiftCard, Reveal, StaggerGroup, StaggerItem } from "@/components/motion";
import { Hero3D } from "@/components/hero-3d";
import TextType from "@/components/TextType";

export const Route = createFileRoute("/security")({
  head: () => ({
    meta: [
      { title: "Security & Trust — Autumic" },
      {
        name: "description",
        content:
          "How Autumic protects customer data with database row-level security, encrypted provider credentials, signed webhooks and staff-scoped audit records.",
      },
      { property: "og:title", content: "Security & Trust — Autumic" },
      {
        property: "og:description",
        content:
          "Database row-level security, encrypted provider credentials, signed webhooks and staff-scoped audit records.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SecurityPage,
});

const pillars = [
  {
    icon: Database,
    title: [
      "Row-level tenant isolation",
      "ডেটাবেসের সারি পর্যায়ে ক্লায়েন্টের ডেটা পৃথকীকরণ",
    ] as const,
    body: [
      "Row-level security is enabled on all 111 public tables across our four production databases. Tables without user-facing policies are restricted to service-role access; tenant-facing access is evaluated at the database layer.",
      "আমাদের চারটি প্রোডাকশন ডেটাবেসের ১১১টি পাবলিক টেবিলেই Row-Level Security চালু আছে। ব্যবহারকারী-উন্মুক্ত নীতি নেই এমন টেবিল শুধু সার্ভিস-রোলের জন্য সীমিত; টেন্যান্ট-সংশ্লিষ্ট প্রবেশাধিকার ডেটাবেস স্তরেই যাচাই হয়।",
    ] as const,
  },
  {
    icon: Lock,
    title: ["Encrypted provider credentials", "প্রদানকারীর গোপন তথ্য এনক্রিপশন"] as const,
    body: [
      "Provider API credentials are encrypted server-side with AES-256-GCM before storage. The 32-byte encryption key is held in a server-only environment variable. Transport and managed database encryption are provided by our hosting and database vendors; we do not claim a specific TLS version or universal at-rest cipher without vendor-level verification.",
      "প্রদানকারীর API credential সংরক্ষণের আগে সার্ভার-সাইডে AES-256-GCM দিয়ে এনক্রিপ্ট করা হয়। ৩২-বাইট এনক্রিপশন কী শুধু সার্ভার-সাইড পরিবেশ ভেরিয়েবলে রাখা হয়। সংযোগ ও পরিচালিত ডেটাবেসের এনক্রিপশন হোস্টিং ও ডেটাবেস প্রদানকারীর নিয়ন্ত্রণে; যাচাই ছাড়া আমরা নির্দিষ্ট TLS সংস্করণ বা সব ডেটার এনক্রিপশন অ্যালগরিদম দাবি করি না।",
    ] as const,
  },
  {
    icon: ServerCog,
    title: ["AI provider data handling", "AI প্রদানকারীর কাছে ডেটা ব্যবস্থাপনা"] as const,
    body: [
      "Only the conversation content and approved business context needed for a response are sent to the configured inference provider. Retention and model-training terms vary by provider, model and account settings; review the provider terms for the model configured in your workspace.",
      "উত্তর তৈরির জন্য প্রয়োজনীয় কথোপকথন ও অনুমোদিত ব্যবসায়িক প্রেক্ষাপটই কনফিগার করা AI প্রদানকারীর কাছে পাঠানো হয়। ডেটা সংরক্ষণ ও মডেল প্রশিক্ষণের শর্ত প্রদানকারী, মডেল ও অ্যাকাউন্ট সেটিংস অনুযায়ী ভিন্ন হয়; আপনার ওয়ার্কস্পেসে ব্যবহৃত মডেলের প্রদানকারীর শর্তাবলি দেখুন।",
    ] as const,
  },
  {
    icon: KeyRound,
    title: ["Signed webhooks & origin locks", "স্বাক্ষরিত ওয়েবহুক ও উৎস লক"] as const,
    body: [
      "Outbound webhooks are signed with a per-tenant secret. Widgets only load on the exact domain bound to the account — anywhere else is refused.",
      "বহির্গামী ওয়েবহুক প্রতিটি ক্লায়েন্টের নিজস্ব গোপন কী দিয়ে স্বাক্ষরিত হয়। উইজেট শুধু অ্যাকাউন্টের সঙ্গে যুক্ত নির্দিষ্ট ডোমেইনেই লোড হয়—অন্য কোথাও অনুমতি দেওয়া হয় না।",
    ] as const,
  },
  {
    icon: ScrollText,
    title: ["Administrative audit history", "অ্যাডমিন অডিট ইতিহাস"] as const,
    body: [
      "Payment decisions, provisioning, pricing changes and staff changes are recorded with actor, target and timestamp in a staff-restricted audit log. The application writes new audit entries; this log is not represented as tamper-proof storage.",
      "পেমেন্টের সিদ্ধান্ত, সেবা চালু, মূল্য পরিবর্তন ও কর্মী পরিবর্তন—কারা করেছেন, কোন বিষয়ে করেছেন এবং কখন করেছেন—এসব তথ্য কর্মী-সীমাবদ্ধ অডিট লগে রাখা হয়। অ্যাপ্লিকেশন নতুন অডিট এন্ট্রি যোগ করে; এই লগকে ট্যাম্পার-প্রুফ স্টোরেজ হিসেবে দাবি করা হয় না।",
    ] as const,
  },
  {
    icon: Users,
    title: ["Strict role separation", "দায়িত্বের কঠোর পৃথকীকরণ"] as const,
    body: [
      "Administrative actions are checked server-side against the caller’s assigned role and permissions. Sensitive operations are limited to authorized staff roles.",
      "প্রশাসনিক কাজের আগে সার্ভার-সাইডে ব্যবহারকারীর নির্ধারিত ভূমিকা ও অনুমতি যাচাই করা হয়। সংবেদনশীল কাজ শুধু অনুমোদিত কর্মী-ভূমিকার জন্য সীমিত।",
    ] as const,
  },
];

export default function SecurityPage() {
  const t = useT();
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden px-4 py-20 sm:px-6">
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
          />
          <Hero3D />
          <Reveal className="relative mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground backdrop-blur">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" />{" "}
              {t("Trust centre", "আস্থা কেন্দ্র")}
            </span>
            <TextType
              as="h1"
              className="mt-5 text-4xl font-black tracking-tight sm:text-5xl"
              text={t(
                "Built so your customer data never leaves its lane",
                "আপনার গ্রাহকের ডেটা নির্ধারিত সীমানায় সুরক্ষিত রাখার জন্য তৈরি",
              )}
              loop={false}
              typingSpeed={34}
            />
            <p className="mt-4 text-lg text-muted-foreground">
              {t(
                "Every automation runs inside a tenant boundary enforced by the database, not by application code that can be bypassed.",
                "প্রতিটি অটোমেশন ডেটাবেস দ্বারা নিয়ন্ত্রিত ক্লায়েন্টের নিজস্ব সীমানায় চলে, পাশ কাটানো সম্ভব এমন অ্যাপ্লিকেশন কোডের ওপর নির্ভর করে না।",
              )}
            </p>
          </Reveal>
        </section>

        <section id="isolation" className="px-4 pb-20 sm:px-6">
          <StaggerGroup className="mx-auto grid max-w-7xl gap-5 md:grid-cols-2 lg:grid-cols-3">
            {pillars.map((p) => (
              <StaggerItem key={p.title[0]}>
                <LiftCard className="h-full">
                  <div className="h-full rounded-2xl border border-border bg-card/70 p-6 backdrop-blur">
                    <p.icon className="h-5 w-5 text-primary" />
                    <h2 className="mt-4 text-lg font-bold">{t(p.title[0], p.title[1])}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {t(p.body[0], p.body[1])}
                    </p>
                  </div>
                </LiftCard>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </section>

        <section id="data" className="border-y border-border bg-card/40 px-4 py-16 sm:px-6">
          <Reveal className="mx-auto max-w-3xl">
            <h2 className="text-2xl font-black tracking-tight">
              {t("Data handling", "ডেটা ব্যবস্থাপনা")}
            </h2>
            <dl className="mt-6 space-y-5 text-sm">
              {[
                [
                  t("What we store", "আমরা যা সংরক্ষণ করি"),
                  t(
                    "Company profile, billing records, automation configuration, conversation transcripts and captured leads.",
                    "প্রতিষ্ঠানের প্রোফাইল, বিলিং রেকর্ড, অটোমেশনের কনফিগারেশন, কথোপকথনের প্রতিলিপি ও সংগৃহীত সম্ভাব্য গ্রাহকের তথ্য।",
                  ),
                ],
                [
                  t("What we never store", "আমরা যা কখনো সংরক্ষণ করি না"),
                  t(
                    "Card numbers, bank credentials or provider API keys in plain text.",
                    "কার্ড নম্বর, ব্যাংকের গোপন তথ্য বা প্রদানকারীর API কী সাধারণ পাঠ্য আকারে।",
                  ),
                ],
                [
                  t("Retention", "সংরক্ষণের মেয়াদ"),
                  t(
                    "Retention depends on the data type, service configuration and applicable requirements. Contact us to request an export or deletion; we will confirm the scope and timing before processing.",
                    "ডেটার ধরন, সেবার কনফিগারেশন ও প্রযোজ্য নিয়ম অনুযায়ী সংরক্ষণের মেয়াদ নির্ধারিত হয়। ডেটা রপ্তানি বা মুছে ফেলার অনুরোধ জানাতে যোগাযোগ করুন; প্রক্রিয়ার আগে পরিধি ও সময়সীমা নিশ্চিত করা হবে।",
                  ),
                ],
                [
                  t("Your rights", "আপনার অধিকার"),
                  t(
                    "You may request an export or deletion of tenant data. Some billing, security or audit records may need to be retained where required for legal, fraud-prevention or operational reasons.",
                    "ক্লায়েন্ট ডেটা রপ্তানি বা মুছে ফেলার অনুরোধ করতে পারেন। আইনগত, জালিয়াতি প্রতিরোধ বা পরিচালনাগত কারণে কিছু বিলিং, নিরাপত্তা বা অডিট রেকর্ড সংরক্ষণ করতে হতে পারে।",
                  ),
                ],
                [
                  t("Sub-processors", "সহযোগী প্রক্রিয়াকারী"),
                  t(
                    "Managed cloud database and hosting, plus the AI inference providers powering replies.",
                    "পরিচালিত ক্লাউড ডেটাবেস ও হোস্টিং এবং উত্তর তৈরির AI ইনফারেন্স প্রদানকারীরা।",
                  ),
                ],
              ].map(([term, desc]) => (
                <div key={term} className="rounded-xl border border-border bg-background/60 p-4">
                  <dt className="font-bold text-foreground">{term}</dt>
                  <dd className="mt-1 text-muted-foreground">{desc}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </section>

        <section id="audit" className="px-4 py-16 sm:px-6">
          <Reveal className="mx-auto max-w-3xl">
            <h2 className="flex items-center gap-2 text-2xl font-black tracking-tight">
              <FileLock2 className="h-5 w-5 text-primary" />{" "}
              {t("Audit log specification", "অডিট লগের বিবরণ")}
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              {t(
                "Audit entries record who acted, which resource was affected, when it happened and relevant change metadata. Access is limited to platform staff. These records support operational accountability; independently verified tamper-proof storage is not currently claimed.",
                "অডিট এন্ট্রিতে কে কাজ করেছেন, কোন রিসোর্সে প্রভাব পড়েছে, কখন ঘটেছে এবং পরিবর্তনের প্রাসঙ্গিক তথ্য থাকে। প্রবেশাধিকার প্ল্যাটফর্ম কর্মীদের মধ্যে সীমিত। এসব রেকর্ড পরিচালনাগত জবাবদিহি নিশ্চিত করতে সহায়তা করে; স্বাধীনভাবে যাচাইকৃত ট্যাম্পার-প্রুফ স্টোরেজের দাবি বর্তমানে করা হয় না।",
              )}
            </p>
            <ul className="mt-5 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
              {[
                "payment.approved / payment.rejected",
                "automation.provisioned",
                "pricing.updated",
                "invite.accepted",
                "assistant_query",
                "database.wiped",
              ].map((a) => (
                <li
                  key={a}
                  className="rounded-lg border border-border bg-card/60 px-3 py-2 font-mono text-xs"
                >
                  {a}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm text-muted-foreground">
              {t("Found a problem?", "কোনো সমস্যা পেয়েছেন?")}{" "}
              <a
                className="font-semibold text-primary"
                href="mailto:info@autumic.com?subject=Vulnerability%20disclosure"
              >
                {t("Report it privately", "গোপনে জানান")}
              </a>{" "}
              and we review reports promptly.
            </p>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
