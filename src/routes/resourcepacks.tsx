import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/site/ServicePage";
import { serviceHead } from "@/lib/seo";

export const Route = createFileRoute("/resourcepacks")({
  head: () => serviceHead("resourcepacks"),
  component: () => <ServicePage id="resourcepacks" />,
});
