import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import type { Service } from "@/lib/services";

type ServiceGroupCardProps = {
  title: string;
  description: string;
  services: readonly Service[];
  art: string;
  ctaTitle: string;
  ctaCopy: string;
};

const ORDER_URL = "https://t.me/lisiy_bob";

export function ServiceGroupCard({
  title,
  description,
  services,
  art,
  ctaTitle,
  ctaCopy,
}: ServiceGroupCardProps) {
  return (
    <section className="services-group" aria-label={title}>
      <div className="services-group-intro">
        <img src={art} alt="" width={300} height={300} />
        <h2>{title}</h2>
        <p>{description}</p>
        <p className="services-group-cta">
          <strong>{ctaTitle}</strong> {ctaCopy}
        </p>
        <a
          href={ORDER_URL}
          target="_blank"
          rel="noreferrer"
          className="text-link text-link-accent"
          aria-label={`Обсудить проект: ${title}`}
        >
          Обсудить проект <ArrowUpRight aria-hidden="true" />
        </a>
      </div>
      <ul className="services-group-links">
        {services.map((service) => (
          <li key={service.id}>
            <Link to={service.path}>
              <span>
                <strong>{service.title}</strong>
                <span>{service.short}</span>
              </span>
              <ChevronRight aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
