import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Bookmark, LogOut, Menu, Moon, Sun, X } from "lucide-react";
import { useAuth } from "../../context/authContext";
import styles from "./Navbar.module.css";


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
  const { user, checking, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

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

  // Ends the session on the server, then goes Home.
  // The watchlist clears by itself, because WatchlistProvider reads `user`.
  const handleLogout = async () => {
    closeMenu();
    setLoggingOut(true);
    try {
      await logout();
    } catch {
      // logout() already cleared the user on screen, so nothing else to do
    } finally {
      setLoggingOut(false);
      navigate("/");
    }
  };

  // Guests see Sign In / Register. While /me is still answering (checking), show neither,
  // so the links don't flash before switching to Log Out.
  const showGuestLinks = !checking && !user;
  const showLogout = !checking && Boolean(user);

  const mobileItems = [
    { label: "Trending", to: "/#trending", onClick: (e) => goToSection(e, "trending") },
    { label: "Genres", to: "/#genres", onClick: (e) => goToSection(e, "genres") },
    { label: "Watchlist", to: "/watchlist", badge: watchlistCount, onClick: closeMenu },
    ...(showGuestLinks
      ? [
          { label: "Sign In", to: "/login", onClick: closeMenu },
          { label: "Register", to: "/register", onClick: closeMenu },
        ]
      : []),
  ];

  return (
    <>
      <header
        className={`${styles.header} ${headerVariant}`}
      >
        <div className={styles.inner}>
          {/* Brand */}
          <Link to="/" onClick={goHome} className={styles.brand}>
            Cine Planet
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
            {showGuestLinks && (
              <>
                <Link to="/login" className={styles.navLink}>
                  Sign In
                </Link>
                <Link to="/register" className={styles.navLink}>
                  Register
                </Link>
              </>
            )}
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

            {/* Log Out: ghost pill beside Watchlist (from 640px; phones use the menu) */}
            {showLogout && (
              <>
                <span className={styles.divider} aria-hidden="true" />
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className={`${styles.chip} ${styles.logout}`}
                >
                  <LogOut className={styles.logoutIcon} aria-hidden="true" />
                  <span>{loggingOut ? "Logging out…" : "Log Out"}</span>
                </button>
              </>
            )}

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
            {showLogout && (
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                tabIndex={mobileMenuOpen ? 0 : -1}
                style={{
                  transitionDelay: mobileMenuOpen ? `${mobileItems.length * 35}ms` : "0ms",
                }}
                className={`${styles.mobileItem} ${styles.mobileLogout}`}
              >
                <span>{loggingOut ? "Logging out…" : "Log Out"}</span>
                <LogOut className={styles.logoutIcon} aria-hidden="true" />
              </button>
            )}
          </div>
        </nav>
      </div>
    </>
  );
}

export default Navbar;
