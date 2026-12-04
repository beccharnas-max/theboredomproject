"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

export function PageMeta({ title, description }: { title: string; description: string }) {
  useEffect(() => {
    document.title = title;

    let meta = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]'
    );

    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }

    meta.content = description;
  }, [title, description]);

  return null;
}

function Nav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="site-header">
      <Link
        className="brand"
        href="/"
        onClick={() => setOpen(false)}
        aria-label="The Boredom Project home"
      >
        <span className="brand-dot" />
        THE BOREDOM
        <br />
        PROJECT
      </Link>

      <button
        className="menu-toggle"
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="site-nav"
      >
        {open ? "CLOSE" : "MENU"}
      </button>

      <nav
        id="site-nav"
        className={open ? "nav-links open" : "nav-links"}
        aria-label="Main navigation"
      >
        <Link
          href="/"
          className={pathname === "/" ? "active" : undefined}
          onClick={() => setOpen(false)}
        >
          HOME
        </Link>
        <Link
          href="/services"
          className={pathname === "/services" ? "active" : undefined}
          onClick={() => setOpen(false)}
        >
          SERVICES
        </Link>
        <Link
          href="/studio"
          className={pathname === "/studio" ? "active" : undefined}
          onClick={() => setOpen(false)}
        >
          STUDIO
        </Link>
        <Link className="nav-cta" href="/contact" onClick={() => setOpen(false)}>
          START A PROJECT <Arrow />
        </Link>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="footer-top">
        <p>
          GOT A BUSINESS
          <br />
          WITH A STORY?
        </p>

        <Link href="/contact">
          LET'S MAKE
          <br />
          SOMETHING <Arrow />
        </Link>
      </div>

      <div className="footer-bottom">
        <span>THE BOREDOM PROJECT © {new Date().getFullYear()} Gadigal Country
        </span>

        <Link href="/terms">
          TERMS & CONDITIONS
        </Link>

        <a
          href="https://www.instagram.com/theboredomprojectau/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="The Boredom Project on Instagram (opens in a new tab)"
        >
          INSTAGRAM <Arrow />
        </a>

        <span>INDEPENDENTLY MADE. NEVER BORING.
          SURRY HILL SYDNEY AUSTRALIA
        </span>
      </div>
    </footer>
  );
}

export function RootLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [remixed, setRemixed] = useState(false);

  useEffect(() => {
    setRemixed(localStorage.getItem("boredom-palette") === "remix");
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);

  const togglePalette = () => {
    setRemixed((current) => {
      const next = !current;

      localStorage.setItem(
        "boredom-palette",
        next ? "remix" : "original"
      );

      return next;
    });
  };

  return (
    <div className={`app${remixed ? " remixed" : ""}`}>
      <button
        className="palette-toggle"
        type="button"
        aria-pressed={remixed}
        aria-label={`Change colour palette. ${remixed ? "Remixed colours are on" : "Original colours are on"}`}
        onClick={togglePalette}
      >
        <span>CHANGE IT UP</span>
        <i aria-hidden="true">
          <b />
        </i>
      </button>

      <Nav />

      {children}
    </div>
  );
}
