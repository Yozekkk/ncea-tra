import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/site/ServicePage";
import { serviceHead } from "@/lib/seo";

export const Route = createFileRoute("/fancymenu")({
  head: () => serviceHead("fancymenu"),
  component: () => <ServicePage id="fancymenu" />,
});
