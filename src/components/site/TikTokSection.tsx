import { ArrowUpRight } from "lucide-react";

export const TIKTOK_CHANNELS = [
  {
    name: "NCEA Argentia",
    badge: "Официальный",
    status: "Официальный TikTok NCEA",
    handle: "@ncea_argentia",
    description: "Новости студии, анонсы, проекты, обновления и основная деятельность NCEA.",
    href: "https://www.tiktok.com/@ncea_argentia",
    kind: "official",
  },
  {
    name: "NCEA Kreativ",
    badge: "Креативный",
    status: "Креативное направление",
    handle: "@ncea_kreativ",
    description: "Эксперименты, необычные форматы, продвижение, креативы и тестовые идеи NCEA.",
    href: "https://www.tiktok.com/@ncea_kreativ",
    kind: "creative",
  },
] as const;

export function TikTokMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14.4 3.2v9.95a4.85 4.85 0 1 1-4.15-4.8v3.12a1.92 1.92 0 1 0 1.22 1.78V3.2h2.93Zm0 0c.42 2.26 1.77 3.58 4.15 4.02v3.02a8.15 8.15 0 0 1-4.15-1.42"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TikTokSection() {
  return (
    <section className="ref-tiktok" aria-labelledby="tiktok-heading">
      <header className="section-heading">
        <h2 id="tiktok-heading">NCEA в TikTok</h2>
        <p>Следите за основной жизнью NCEA и экспериментами нашей креативной команды.</p>
      </header>
      <div className="ref-tiktok-grid">
        {TIKTOK_CHANNELS.map((channel) => (
          <a
            className={`ref-tiktok-card ref-tiktok-card--${channel.kind}`}
            href={channel.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Открыть TikTok ${channel.name} в новой вкладке`}
            key={channel.href}
          >
            <TikTokMark className="ref-tiktok-icon" />
            <div className="ref-tiktok-card-copy">
              <h3>{channel.name}</h3>
              <small>{channel.status}</small>
              <p>{channel.description}</p>
            </div>
            <footer>
              <span>{channel.handle}</span>
              <strong>
                Смотреть <ArrowUpRight aria-hidden="true" />
              </strong>
            </footer>
          </a>
        ))}
      </div>
    </section>
  );
}
