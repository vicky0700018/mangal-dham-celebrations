import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Administration | Swami Mangal Dham" },
      { name: "description", content: "Venue administration sign-in." },
      { property: "og:title", content: "Administration | Swami Mangal Dham" },
      { property: "og:description", content: "Venue administration sign-in." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/admin/login" });
  },
});
