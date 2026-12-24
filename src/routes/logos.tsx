import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/site/ServicePage";
import { serviceHead } from "@/lib/seo";

export const Route = createFileRoute("/logos")({
  head: () => serviceHead("logos"),
  component: () => <ServicePage id="logos" />,
});
