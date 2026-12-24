import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { ServiceGroupCard } from "@/components/site/ServiceGroupCard";
import { CommunityHero, CommunityShell } from "@/features/community/CommunityShell";
import { SERVICE_ART } from "@/lib/service-art";
import { breadcrumbs, pageHead } from "@/lib/seo";
import { GROUPS, SERVICES, type ServiceGroup } from "@/lib/services";

const GROUP_PRESENTATIONS: Record<
  ServiceGroup,
  { description: string; art: string; ctaTitle: string; ctaCopy: string }
> = {
  mc: {
    description:
      "Серверная инженерия, игровые механики и техническая основа проекта: от идеи до стабильного запуска.",
    art: SERVICE_ART.plugins[0].src,
    ctaTitle: "Нужна своя механика?",
    ctaCopy: "Опишите задачу, предложим технический формат.",
  },
  content: {
    description:
      "Создаём визуальный язык и игровой контент, которые помогают Minecraft-проекту запомниться.",
    art: SERVICE_ART.design[0].src,
    ctaTitle: "Нужен цельный образ?",
    ctaCopy: "Соберём задачу в понятное творческое направление.",
  },
  other: {
    description:
      "Ивенты, сайты и сопровождение: всё, что соединяет проект с аудиторией и поддерживает его рост.",
    art: SERVICE_ART.events[0].src,
    ctaTitle: "Задача вне списка?",
    ctaCopy: "Расскажите о ней напрямую менеджеру NCEA.",
  },
};

export const Route = createFileRoute("/services")({
  head: () =>
    pageHead({
      title: "Услуги NCEA — разработка и контент",
      description:
        "Все услуги NCEA для Minecraft-проектов: плагины, сборки, настройка серверов, сайты, карты, дизайн, ресурспаки и ивенты.",
      path: "/services",
      jsonLd: [
        breadcrumbs([
          ["Главная", "/"],
          ["Услуги", "/services"],
        ]),
      ],
    }),
  component: ServicesPage,
});
function ServicesPage() {
  return (
    <CommunityShell>
      <div className="community-section">
        <CommunityHero
          title="Услуги NCEA"
          description="Разработка, контент и сопровождение Minecraft-проектов. Выберите направление, детали и формат обсудим напрямую."
        />
        <div className="services-groups">
          {GROUPS.map((group) => (
            <ServiceGroupCard
              key={group.id}
              title={group.label}
              services={SERVICES.filter((service) => service.group === group.id)}
              {...GROUP_PRESENTATIONS[group.id]}
            />
          ))}
        </div>
        <section className="ref-order-banner">
          <div>
            <h2>Не нашли точное направление?</h2>
            <p>Соберём решение вокруг вашей задачи.</p>
          </div>
          <a href="https://t.me/lisiy_bob" target="_blank" rel="noreferrer">
            Написать менеджеру
            <ArrowUpRight aria-hidden="true" />
          </a>
        </section>
      </div>
    </CommunityShell>
  );
}
