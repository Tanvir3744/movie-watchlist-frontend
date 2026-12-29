import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Bookmark, Menu, Moon, Sun, X } from "lucide-react";
import styles from "./Navbar.module.css";

/**
 * Fixed top navigation bar.
 *
 * Props:
 *  - theme:              "light" | "dark"
 *  - onToggleTheme:      () => void
 *  - watchlistCount:     number shown on the Watchlist pill
 *  - onSelectGenreLink:  optional, called when "Genres" is clicked
 *                        (e.g. reset the genre filter to "All")
 *  - transparentAtTop:   on Home, show the transparent header over the
 *                        dark hero until the user scrolls (default true)
 */
function Navbar({
  theme = "dark",
  onToggleTheme,
  watchlistCount = 0,
  onSelectGenreLink,
  transparentAtTop = true,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const isHome = pathname === "/";
  const isWatchlist = pathname === "/watchlist";

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [mobileMenuOpen]);

  // Over the dark hero image on Home (not scrolled, menu closed): light text, no background
  const atTop = !scrolled && !mobileMenuOpen;
  const overDarkHero = transparentAtTop && isHome && atTop;

  // overHero: dark gradient + blur (Home hero) · glass: transparent + blur (top of any page) · solid: after scrolling
  const headerVariant = overDarkHero ? styles.overHero : atTop ? styles.glass : styles.solid;

  const closeMenu = () => setMobileMenuOpen(false);

  // Go to a section on the Home page (e.g. "trending", "genres").
  const goToSection = (e, sectionId) => {
    e.preventDefault();
    closeMenu();
    if (sectionId === "genres") onSelectGenreLink?.();

    const scroll = () => {
      document
        .getElementById(sectionId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    if (isHome) {
      scroll();
    } else {
      navigate("/");
      // wait for the Home page to render before scrolling
      window.setTimeout(scroll, 50);
    }
  };

  const goHome = (e) => {
    closeMenu();
    if (isHome) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const mobileItems = [
    { label: "Trending", to: "/#trending", onClick: (e) => goToSection(e, "trending") },
    { label: "Genres", to: "/#genres", onClick: (e) => goToSection(e, "genres") },
    { label: "Watchlist", to: "/watchlist", badge: watchlistCount, onClick: closeMenu },
    { label: "Sign In", to: "/login", onClick: closeMenu },
    { label: "Register", to: "/register", onClick: closeMenu },
  ];

  return (
    <>
      <header
        className={`${styles.header} ${headerVariant}`}
      >
        <div className={styles.inner}>
          {/* Brand */}
          <Link to="/" onClick={goHome} className={styles.brand}>
            Marquee
          </Link>

          {/* Desktop links */}
          <nav aria-label="Primary" className={styles.nav}>
            <a
              href="/#trending"
              onClick={(e) => goToSection(e, "trending")}
              className={styles.navLink}
            >
              Trending
            </a>
            <a
              href="/#genres"
              onClick={(e) => goToSection(e, "genres")}
              className={styles.navLink}
            >
              Genres
            </a>
            <Link to="/login" className={styles.navLink}>
              Sign In
            </Link>
            <Link to="/register" className={styles.navLink}>
              Register
            </Link>
          </nav>

          {/* Theme switch + Watchlist + mobile menu button */}
          <div className={styles.actions}>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Light mode" : "Dark mode"}
              className={`${styles.chip} ${styles.iconButton}`}
            >
              {theme === "dark" ? (
                <Sun className={styles.icon} aria-hidden="true" />
              ) : (
                <Moon className={styles.icon} aria-hidden="true" />
              )}
            </button>

            <Link
              to="/watchlist"
              onClick={closeMenu}
              aria-label={`Watchlist (${watchlistCount})`}
              aria-current={isWatchlist ? "page" : undefined}
              className={`${styles.chip} ${styles.watchlist} ${
                isWatchlist ? styles.watchlistActive : ""
              }`}
            >
              <Bookmark className={styles.bookmarkIcon} aria-hidden="true" />
              <span className={styles.watchlistLabel}>Watchlist</span>
              <span className={styles.count}>{watchlistCount}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-menu"
              className={`${styles.chip} ${styles.iconButton} ${styles.menuButton}`}
            >
              <Menu
                className={`${styles.menuIcon} ${mobileMenuOpen ? styles.menuIconHiddenLeft : ""}`}
                aria-hidden="true"
              />
              <X
                className={`${styles.menuIcon} ${mobileMenuOpen ? "" : styles.menuIconHiddenRight}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile dropdown + backdrop */}
      <div
        aria-hidden={!mobileMenuOpen}
        className={`${styles.mobileLayer} ${mobileMenuOpen ? styles.open : ""}`}
      >
        <button
          type="button"
          tabIndex={mobileMenuOpen ? 0 : -1}
          aria-label="Close navigation menu"
          onClick={closeMenu}
          className={styles.backdrop}
        />
        <nav
          id="mobile-navigation-menu"
          aria-label="Mobile navigation"
          className={styles.mobileNav}
        >
          <div className={styles.mobileList}>
            {mobileItems.map((item, idx) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={item.onClick}
                tabIndex={mobileMenuOpen ? 0 : -1}
                style={{ transitionDelay: mobileMenuOpen ? `${idx * 35}ms` : "0ms" }}
                className={styles.mobileItem}
              >
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className={styles.mobileBadge}>{item.badge}</span>
                )}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </>
  );
}

export default Navbar;
