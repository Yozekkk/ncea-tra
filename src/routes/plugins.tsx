import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/site/ServicePage";
import { serviceHead } from "@/lib/seo";

export const Route = createFileRoute("/plugins")({
  head: () => serviceHead("plugins"),
  component: () => <ServicePage id="plugins" />,
});
