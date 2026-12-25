import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Send } from "lucide-react";
import { CommunityShell } from "@/features/community/CommunityShell";
import { InteractiveItem } from "@/features/interactive/InteractiveItem";
import { scenePreview, scenePreviewSet, SERVICE_BLOCKS } from "@/lib/service-art";
import { SERVICES, getService } from "@/lib/services";

const ORDER = "https://t.me/lisiy_bob",
  CHANNEL = "https://t.me/ncea_official";
export function ServicePage({ id }: { id: string }) {
  const service = getService(id);
  const index = Math.max(
    0,
    SERVICES.findIndex((s) => s.id === id),
  );
  const block = SERVICE_BLOCKS[index % SERVICE_BLOCKS.length];
  const related = SERVICES.filter((s) => s.id !== id).slice(index % 5, (index % 5) + 3);
  const deliverables = service.steps.slice(0, 4).map((s) => s.title);
  return (
    <CommunityShell>
      <div className="community-section ref-service-page">
        <nav className="ref-breadcrumbs" aria-label="Путь к странице">
          <Link to="/">Главная</Link>
          <span aria-hidden="true">/</span>
          <Link to="/services">Услуги</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{service.title}</span>
        </nav>
        <section className="ref-service-hero">
          <div>
            <h1>{service.title}</h1>
            <p>{service.desc}</p>
            <div className="community-actions">
              <a className="community-button" href={ORDER} target="_blank" rel="noreferrer">
                Заказать <ArrowUpRight aria-hidden="true" />
              </a>
              <a
                className="community-button-secondary"
                href={CHANNEL}
                target="_blank"
                rel="noreferrer"
              >
                <Send aria-hidden="true" /> Telegram-канал
              </a>
            </div>
          </div>
          <InteractiveItem scene={block} name={service.title} className="ref-service-item">
            <img
              src={scenePreview(block)}
              srcSet={scenePreviewSet(block)}
              sizes="(max-width: 520px) 160px, (max-width: 1100px) 230px, 340px"
              alt=""
              width={480}
              height={480}
            />
          </InteractiveItem>
        </section>
        <section className="ref-service-details">
          <div>
            <h2>Работа под вашу задачу</h2>
            <p>
              Без выбора пакетов и автоматического расчёта. Напишите менеджеру, расскажите о
              проекте, и команда предложит подходящий объём и порядок работы.
            </p>
          </div>
          <ul className="ref-deliverables" aria-label="Что входит">
            {[...deliverables, "Связь и согласование результата"].map((item) => (
              <li key={item}>
                <Check aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </section>
        <section className="ref-order-banner">
          <div>
            <h2>Расскажите о вашем проекте</h2>
            <p>Ответим в Telegram и уточним задачу без формы-конфигуратора.</p>
          </div>
          <a href={ORDER} target="_blank" rel="noreferrer">
            Написать в ЛС <ArrowUpRight aria-hidden="true" />
          </a>
        </section>
        <section className="ref-related" aria-labelledby="related-title">
          <div className="ref-related-heading">
            <h2 id="related-title">Другие направления</h2>
            <Link to="/services" className="text-link">
              Все услуги
            </Link>
          </div>
          <ul className="services-group-links">
            {related.map((item) => (
              <li key={item.id}>
                <Link to={item.path}>
                  <span>
                    <strong>{item.title}</strong>
                    <span>{item.short}</span>
                  </span>
                  <ChevronRight aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <Link to="/services" className="back-link">
          <ChevronLeft aria-hidden="true" /> Вернуться к услугам
        </Link>
      </div>
    </CommunityShell>
  );
}
