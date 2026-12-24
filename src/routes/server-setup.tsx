import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/site/ServicePage";
import { serviceHead } from "@/lib/seo";

export const Route = createFileRoute("/server-setup")({
  head: () => serviceHead("server-setup"),
  component: () => <ServicePage id="server-setup" />,
});
