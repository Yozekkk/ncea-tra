import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Gamepad2, Send } from "lucide-react";
import { InteractiveGridBackground } from "@/components/site/InteractiveGridBackground";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ReviewsSection } from "@/components/site/ReviewsSection";
import { TikTokMark, TikTokSection, TIKTOK_CHANNELS } from "@/components/site/TikTokSection";
import { HeroFigure } from "@/features/interactive/HeroFigure";
import { InteractiveItem } from "@/features/interactive/InteractiveItem";
import { scenePreview, scenePreviewSet, SERVICE_SCENES } from "@/lib/service-art";
import { ORGANIZATION, pageHead, SITE_URL } from "@/lib/seo";
import { SERVICES } from "@/lib/services";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead({
      title: "NCEA — разработка Minecraft-проектов",
      description:
        "NCEA создаёт плагины, сборки, сайты, карты, дизайн и ивенты для Minecraft-проектов.",
      path: "/",
      jsonLd: [
        ORGANIZATION,
        { "@type": "WebSite", name: "NCEA", url: `${SITE_URL}/`, inLanguage: "ru" },
      ],
    }),
  component: HomePage,
});

const TG = "https://t.me/ncea_official",
  ORDER = "https://t.me/lisiy_bob",
  DISCORD = "https://discord.gg/u73vDgBMAn";

const TAGS: Record<string, string[]> = {
  plugins: ["Paper", "Purpur", "Velocity"],
  modpacks: ["Forge", "Fabric", "Квесты"],
  "server-setup": ["Ядро", "Защита", "Оптимизация"],
  websites: ["Landing", "Frontend", "Интеграции"],
  design: ["Баннеры", "Discord", "Telegram"],
  events: ["Турниры", "Квесты", "Сезоны"],
};

const featured = ["plugins", "modpacks", "server-setup", "websites", "design", "events"]
  .map((id) => SERVICES.find((service) => service.id === id))
  .filter(Boolean) as typeof SERVICES;

const STATS = [
  ["7+", "специалистов"],
  ["12", "направлений"],
  ["50+", "выполненных задач"],
  ["7/7", "связь с командой"],
] as const;

function HomePage() {
  return (
    <div className="ref-site">
      <InteractiveGridBackground />
      <SiteHeader />
      <main>
        <section className="ref-hero" id="home">
          <div>
            <h1>NCEA</h1>
            <div className="ref-hero-copy">
              <p>Разработка, оформление и поддержка Minecraft-проектов</p>
              <p>
                Плагины, сборки, сайты, дизайн и серверные решения. Для владельцев проектов, команд
                и сообществ.
              </p>
            </div>
            <div className="community-actions">
              <a className="community-button" href={ORDER} target="_blank" rel="noreferrer">
                Обсудить проект
                <ArrowUpRight aria-hidden="true" />
              </a>
              <Link className="community-button-secondary" to="/services">
                Все {SERVICES.length} услуг
              </Link>
            </div>
          </div>
          <HeroFigure>
            <img
              src="/images/models/hero-560.webp"
              srcSet="/images/models/hero-560.webp 560w, /images/models/hero-760.webp 760w, /images/models/hero-1120.webp 1120w"
              sizes="(max-width: 820px) min(100vw - 32px, 380px), 560px"
              alt=""
              width={1120}
              height={1020}
              fetchPriority="high"
              draggable={false}
            />
          </HeroFigure>
        </section>

        <dl className="ref-stats">
          {STATS.map(([value, label]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <section className="ref-services" aria-labelledby="services-title">
          <header className="section-heading">
            <h2 id="services-title">Разработка и контент</h2>
            <p>
              Реальные услуги команды, без калькуляторов и скрытых пакетов. Задачу и формат
              обсуждаем напрямую.
            </p>
          </header>
          <div className="ref-service-grid">
            {featured.map((service) => (
              <article className="ref-service-card" key={service.id}>
                <div className="ref-service-content">
                  <h3>
                    <Link to={service.path}>{service.title}</Link>
                  </h3>
                  <p>{service.short}</p>
                  <ul className="ref-tags" aria-label="Что используем">
                    {TAGS[service.id].map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                  <div className="ref-service-links">
                    <Link
                      to={service.path}
                      className="text-link"
                      aria-label={`Подробнее: ${service.title}`}
                    >
                      Подробнее
                    </Link>
                    <a
                      href={ORDER}
                      target="_blank"
                      rel="noreferrer"
                      className="text-link text-link-accent"
                      aria-label={`Заказать: ${service.title}`}
                    >
                      Заказать <ArrowUpRight aria-hidden="true" />
                    </a>
                  </div>
                </div>
                <InteractiveItem
                  scene={SERVICE_SCENES[service.id as keyof typeof SERVICE_SCENES]}
                  name={service.title}
                  className="ref-voxel-stage"
                >
                  <img
                    src={scenePreview(SERVICE_SCENES[service.id as keyof typeof SERVICE_SCENES])}
                    srcSet={scenePreviewSet(
                      SERVICE_SCENES[service.id as keyof typeof SERVICE_SCENES],
                    )}
                    sizes="(max-width: 820px) 144px, 248px"
                    alt=""
                    width={480}
                    height={480}
                    loading="lazy"
                  />
                </InteractiveItem>
              </article>
            ))}
          </div>
        </section>

        <section className="ref-promos" aria-label="Проект под ключ и хостинг">
          <a className="ref-promo" href={ORDER} target="_blank" rel="noreferrer">
            <span>
              <strong>Проект под ключ</strong>
              <span>Плагины, сборка, сайт и оформление одной командой</span>
            </span>
            <span className="ref-promo-action">
              Обсудить проект <ArrowUpRight aria-hidden="true" />
            </span>
          </a>
          <a
            className="ref-partner"
            href="https://my.awas.ovh/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>
              <strong>Надёжный хостинг для ваших игровых проектов</strong>
              <span>Официальный партнёр NCEA</span>
            </span>
            <span className="ref-promo-action">
              Перейти на хостинг <ArrowUpRight aria-hidden="true" />
            </span>
          </a>
        </section>

        <ReviewsSection />

        <TikTokSection />

        <section className="ref-community" id="contacts" aria-labelledby="contacts-title">
          <header className="section-heading">
            <h2 id="contacts-title">Оставайтесь на связи</h2>
          </header>
          <div className="ref-community-grid">
            <a className="ref-social-card ref-telegram" href={TG} target="_blank" rel="noreferrer">
              <Send aria-hidden="true" />
              <span>
                <strong>Telegram</strong>
                <span>@ncea_official: новости, кейсы и обновления агентства</span>
              </span>
              <b>
                Подписаться <ArrowUpRight aria-hidden="true" />
              </b>
            </a>
            <a
              className="ref-social-card ref-discord"
              href={DISCORD}
              target="_blank"
              rel="noreferrer"
            >
              <Gamepad2 aria-hidden="true" />
              <span>
                <strong>Discord</strong>
                <span>Сервер NCEA</span>
              </span>
              <b>
                Вступить <ArrowUpRight aria-hidden="true" />
              </b>
            </a>
          </div>
          <p className="ref-community-tiktok">
            <TikTokMark />
            <span>TikTok:</span>
            {TIKTOK_CHANNELS.map((channel) => (
              <a
                href={channel.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Открыть TikTok ${channel.name} в новой вкладке`}
                key={channel.href}
              >
                {channel.name}
              </a>
            ))}
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
