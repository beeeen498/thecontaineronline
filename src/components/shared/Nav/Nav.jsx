"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslations } from "@/hooks/useTranslations";
import "./Nav.scss";
import { scrollBehavior } from "@/lib/motion";

export default function Nav({ isMenuOpen, onClose }) {
  const { language } = useLanguage();
  const t = useTranslations();
  const isHebrew = language === "Hebrew";
  const [activeAnchor, setActiveAnchor] = useState("");
  const router = useRouter();
  const pathname = usePathname();

  const closeMenu = () => {
    onClose?.();
    setActiveAnchor("");
  };

  // Escape closes the mobile menu
  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isMenuOpen, onClose]);

  const scrollToSection = (hash) => {
    const element = document.querySelector(hash);
    if (!element) return;
    const topBar = document.querySelector(".top-bar");
    const offset = topBar ? topBar.getBoundingClientRect().height : 0;
    const top =
      element.getBoundingClientRect().top + window.scrollY - offset - 16;
    window.scrollTo({ top, behavior: scrollBehavior() });
  };

  const handleAnchorClick = (e, href) => {
    e.preventDefault();
    closeMenu();
    const hash = href.includes("#") ? "#" + href.split("#")[1] : "";
    if (window.location.pathname !== "/") {
      router.push(href);
    } else {
      history.pushState(null, "", hash);
      scrollToSection(hash);
      setActiveAnchor(hash);
    }
  };

  const navItems = (
    <>
      <li
        className={`nav__item ${pathname === "/" && !activeAnchor ? "nav__item--active" : ""}`}
      >
        <Link href="/" onClick={closeMenu} aria-current={pathname === "/" && !activeAnchor ? "page" : undefined}>
          {t.nav.home}
        </Link>
      </li>
      <li
        className={`nav__item ${activeAnchor === "#about" ? "nav__item--active" : ""}`}
      >
        <Link href="/#about" onClick={(e) => handleAnchorClick(e, "/#about")}>
          {t.nav.about}
        </Link>
      </li>
      <li
        className={`nav__item ${pathname === "/fashion" ? "nav__item--active" : ""}`}
      >
        <Link href="/fashion" onClick={closeMenu} aria-current={pathname === "/fashion" ? "page" : undefined}>
          {t.nav.fashion}
        </Link>
      </li>
      <li
        className={`nav__item ${pathname === "/art" ? "nav__item--active" : ""}`}
      >
        <Link href="/art" onClick={closeMenu} aria-current={pathname === "/art" ? "page" : undefined}>
          {t.nav.art}
        </Link>
      </li>
      <li
        className={`nav__item ${pathname === "/info" ? "nav__item--active" : ""}`}
      >
        <Link href="/info" onClick={closeMenu} aria-current={pathname === "/info" ? "page" : undefined}>
          {t.nav.info}
        </Link>
      </li>
      <li
        className={`nav__item ${activeAnchor === "#contact" ? "nav__item--active" : ""}`}
      >
        <Link href="/#contact" onClick={(e) => handleAnchorClick(e, "/#contact")}>
          {t.nav.contact}
        </Link>
      </li>
    </>
  );

  return (
    <>
      {/* ─── Desktop Nav ──────────────────────────────────── */}
      <nav className={`nav ${isHebrew ? "nav--rtl" : ""}`} aria-label={isHebrew ? "ראשי" : "Main"}>
        <ul className="nav__list">{navItems}</ul>
      </nav>

      {/* ─── Mobile Nav ───────────────────────────────────── */}
      {/* inert while closed: Tab can't reach the hidden links */}
      <nav
        id="mobile-menu"
        className={`mobile-nav__menu ${isMenuOpen ? "mobile-nav__menu--open" : ""} ${isHebrew ? "mobile-nav__menu--rtl" : ""}`}
        inert={!isMenuOpen || undefined}
        aria-label={isHebrew ? "תפריט" : "Menu"}
      >
        <ul className="mobile-nav__list">{navItems}</ul>
      </nav>
    </>
  );
}
