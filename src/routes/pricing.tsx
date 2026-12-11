import { createFileRoute, redirect } from "@tanstack/react-router";

// Preserve the public pricing URL while routing visitors to the live custom-package flow.
export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing & Custom Packages — Autumic" },
      {
        name: "description",
        content:
          "Autumic scopes AI automation packages around your workflows. Request a free consultation and a tailored proposal.",
      },
      { property: "og:title", content: "Pricing & Custom Packages — Autumic" },
      {
        property: "og:description",
        content:
          "Explore custom AI automation packages and request a tailored proposal from Autumic.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/checkout/", statusCode: 301 });
  },
});
