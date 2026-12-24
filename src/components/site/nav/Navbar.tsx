import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BriefcaseBusiness,
  Home,
  MessageCircle,
  MessageSquareQuote,
  Send,
  ShoppingBag,
  UsersRound,
} from "lucide-react";
import { LOGO_MARK } from "@/components/site/ui";
import { AccountMenu } from "@/features/auth/AccountMenu";
import { PublicAnnouncement } from "../PublicAnnouncement";

const links = [
  { label: "Главная", href: "/", icon: Home },
  { label: "Услуги", href: "/services", icon: BriefcaseBusiness },
  { label: "Сотрудники", href: "/workers", icon: UsersRound },
  { label: "Форум", href: "/forum", icon: MessageCircle },
  { label: "Маркетплейс", href: "/marketplace", icon: ShoppingBag },
  { label: "Отзывы", href: "/#reviews", icon: MessageSquareQuote },
  { label: "Контакты", href: "/#contacts", icon: Send },
] as const;

export function Navbar() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [hash, setHash] = useState("");

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  const currentLocation = `${pathname}${hash}`;
  const isActive = (href: (typeof links)[number]["href"]) => {
    if (href === "/") return currentLocation === "/";
    if (href.startsWith("/#")) return currentLocation === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <PublicAnnouncement />
      <header className="ref-header">
        <div className="ref-navbar">
          <Link
            to="/"
            className="ref-brand"
            aria-label="NCEA — на главную"
            activeOptions={{ exact: true, includeHash: true }}
          >
            <img src={LOGO_MARK} alt="" width={36} height={36} />
          </Link>
          <nav className="ref-desktop-nav" aria-label="Основная навигация">
            {links.map(({ label, href }) => {
              const active = isActive(href);
              return (
                <a
                  key={label}
                  href={href}
                  className={active ? "is-active" : ""}
                  aria-current={active ? "page" : undefined}
                >
                  {label}
                </a>
              );
            })}
          </nav>
          <div className="ref-navbar-account">
            <AccountMenu />
          </div>
        </div>
      </header>

      <nav className="ref-mobile-tabbar" aria-label="Мобильная навигация">
        <Link
          to="/"
          className="ref-mobile-tabbar-brand"
          aria-label="NCEA — на главную"
          activeOptions={{ exact: true, includeHash: true }}
        >
          <img src={LOGO_MARK} alt="" width={32} height={32} />
        </Link>
        <div className="ref-mobile-tabbar-links">
          {links
            .filter(({ href }) => ["/", "/services", "/forum", "/marketplace"].includes(href))
            .map(({ label, href, icon: Icon }) => {
              const active = isActive(href);
              const content = (
                <>
                  <span className="ref-mobile-tabbar-icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <span className="ref-mobile-tabbar-label">{label}</span>
                </>
              );

              return (
                <a
                  key={label}
                  href={href}
                  className={`ref-mobile-tabbar-link${active ? " is-active" : ""}`}
                  aria-label={label}
                  aria-current={active ? "page" : undefined}
                >
                  {content}
                </a>
              );
            })}
          <div className="ref-mobile-account">
            <AccountMenu compact />
          </div>
        </div>
      </nav>
    </>
  );
}
