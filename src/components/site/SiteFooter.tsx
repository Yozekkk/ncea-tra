import { Link } from "@tanstack/react-router";
import { LOGO_MARK } from "@/components/site/ui";

export function SiteFooter() {
  return (
    <footer className="ref-footer">
      <div className="ref-footer-inner">
        <div className="ref-footer-grid">
          <div className="ref-footer-brand">
            <Link to="/">
              <img src={LOGO_MARK} alt="" width={36} height={36} loading="lazy" />
              <strong>NCEA</strong>
            </Link>
            <p>
              Minecraft Digital Agency: разработка, дизайн, контент и поддержка игровых проектов.
            </p>
            <small>© {new Date().getFullYear()} NCEA</small>
          </div>
          <div>
            <h2>Навигация</h2>
            <ul>
              <li>
                <Link to="/services">Услуги</Link>
              </li>
              <li>
                <a href="/workers">Сотрудники</a>
              </li>
              <li>
                <Link to="/forum">Форум</Link>
              </li>
              <li>
                <Link to="/marketplace">Маркетплейс</Link>
              </li>
              <li>
                <a href="/#reviews">Отзывы</a>
              </li>
            </ul>
          </div>
          <div>
            <h2>Направления</h2>
            <ul>
              <li>
                <Link to="/plugins">Плагины</Link>
              </li>
              <li>
                <Link to="/server-setup">Настройка серверов</Link>
              </li>
              <li>
                <Link to="/websites">Сайты</Link>
              </li>
              <li>
                <Link to="/design">Дизайн</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2>Связь</h2>
            <ul>
              <li>
                <a href="https://t.me/lisiy_bob" target="_blank" rel="noreferrer">
                  Написать в ЛС
                </a>
              </li>
              <li>
                <a href="https://t.me/ncea_official" target="_blank" rel="noreferrer">
                  Telegram-канал
                </a>
              </li>
            </ul>
          </div>
        </div>
        <p className="ref-legal">
          Это не официальный продукт или услуга Minecraft. NCEA не одобрена и не связана с Mojang
          Studios или Microsoft. Minecraft является товарным знаком Mojang Studios. Все упомянутые
          товарные знаки принадлежат их владельцам.
        </p>
        <p className="ref-legal">
          В 3D-моделях использованы текстуры блоков и предметов из Classic Faithful 64x (2025q1),
          автор{" "}
          <a href="https://faithfulpack.net/" target="_blank" rel="noreferrer">
            Faithful Resource Pack
          </a>
          , <a href="/licenses/classic-faithful-64x.txt">лицензия</a>. NCEA не связана с командой
          Faithful и не одобрена ею.
        </p>
      </div>
    </footer>
  );
}
