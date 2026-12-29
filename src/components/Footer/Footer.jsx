import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ArrowUp, ArrowUpRight, Moon, Sun } from "lucide-react";
import styles from "./Footer.module.css";

// Same genre list as the design. Pass `genres` to use your own (e.g. from the API).
const DEFAULT_GENRES = ["Sci-Fi", "Thriller", "Drama", "Action", "Romance", "Documentary"];

/**
 * Global footer.
 *
 * Props:
 *  - theme:          "light" | "dark" (label/icon of the theme button)
 *  - onToggleTheme:  () => void
 *  - watchlistCount: number shown next to "Watchlist" (default 0)
 *  - genres:         genre names for the Genres column
 *  - onSelectGenre:  (genre) => void, e.g. set the genre filter ("All" for "All Genres")
 */
function Footer({
  theme = "dark",
  onToggleTheme,
  watchlistCount = 0,
  genres = DEFAULT_GENRES,
  onSelectGenre,
}) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isHome = pathname === "/";

  // Newsletter: design preview only, nothing is sent.
  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  // Scroll to a section on Home ("top", "trending", "genres").
  // From another page: go Home first, then scroll.
  const goToSection = (sectionId) => {
    const scroll = () => {
      if (sectionId === "top") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        document
          .getElementById(sectionId)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    if (isHome) {
      scroll();
    } else {
      navigate("/");
      window.setTimeout(scroll, 50); // wait for Home to render
    }
  };

  const sectionLink = (sectionId) => (e) => {
    e.preventDefault();
    goToSection(sectionId);
  };

  const selectGenre = (genre) => {
    onSelectGenre?.(genre);
    goToSection("genres");
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.grid}>
          {/* Brand + newsletter */}
          <div className={styles.brandColumn}>
            <a href="/" onClick={sectionLink("top")} className={styles.brand}>
              Marquee
            </a>
            <p className={styles.blurb}>
              Curated cinema discovery for late-night screenings, wide-format theatrical
              releases, and enduring genre classics.
            </p>

            <div className={styles.signup}>
              <p className={styles.eyebrow}>Weekly Screening Notes</p>
              <form onSubmit={handleSubscribe} className={styles.form}>
                <label htmlFor="footer-email" className={styles.srOnly}>
                  Email address
                </label>
                <input
                  id="footer-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (subscribed) setSubscribed(false);
                  }}
                  placeholder="you@example.com"
                  required
                  className={styles.input}
                />
                <button type="submit" className={styles.submit}>
                  Subscribe
                </button>
              </form>
              {subscribed ? (
                <p role="status" className={`${styles.note} ${styles.noteSuccess}`}>
                  Subscribed — preview only, no emails are sent.
                </p>
              ) : (
                <p className={styles.note}>One quiet digest every Friday featuring new arrivals.</p>
              )}
            </div>
          </div>

          {/* Link columns */}
          <div className={styles.columns}>
            <nav aria-labelledby="footer-explore">
              <h3 id="footer-explore" className={styles.heading}>
                Explore
              </h3>
              <ul className={styles.list}>
                <li>
                  <a href="/" onClick={sectionLink("top")} className={styles.link}>
                    Featured
                  </a>
                </li>
                <li>
                  <a href="/#trending" onClick={sectionLink("trending")} className={styles.link}>
                    Trending Now
                  </a>
                </li>
                <li>
                  <a
                    href="/#genres"
                    onClick={(e) => {
                      e.preventDefault();
                      selectGenre("All");
                    }}
                    className={styles.link}
                  >
                    All Genres
                  </a>
                </li>
                <li>
                  <Link to="/watchlist" className={`${styles.link} ${styles.withCount}`}>
                    <span>Watchlist</span>
                    <span className={styles.count}>({watchlistCount})</span>
                  </Link>
                </li>
              </ul>
            </nav>

            <nav aria-labelledby="footer-genres">
              <h3 id="footer-genres" className={styles.heading}>
                Genres
              </h3>
              <ul className={styles.list}>
                {genres.map((genre) => (
                  <li key={genre}>
                    <button
                      type="button"
                      onClick={() => selectGenre(genre)}
                      className={`${styles.linkButton} ${styles.link} ${styles.genreButton}`}
                    >
                      <span>{genre}</span>
                      <ArrowUpRight className={styles.arrow} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <div className={styles.accountColumn}>
              <nav aria-labelledby="footer-account">
                <h3 id="footer-account" className={styles.heading}>
                  Account
                </h3>
                <ul className={styles.list}>
                  <li>
                    <Link to="/login" className={styles.link}>
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className={styles.link}>
                      Create Account
                    </Link>
                  </li>
                </ul>
              </nav>

              <div className={styles.themeWrap}>
                <button type="button" onClick={onToggleTheme} className={styles.themeButton}>
                  {theme === "dark" ? (
                    <>
                      <Sun className={styles.themeIcon} aria-hidden="true" />
                      <span>Light Mode</span>
                    </>
                  ) : (
                    <>
                      <Moon className={styles.themeIcon} aria-hidden="true" />
                      <span>Dark Mode</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom row */}
        <div className={styles.bottom}>
          <div className={styles.copyRow}>
            <span>© 2026 Marquee</span>
            <span className={styles.dot} aria-hidden="true">
              ·
            </span>
            <span>Trending Cinema &amp; Genre Archive</span>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className={styles.backTop}
          >
            <span>Back to top</span>
            <ArrowUp className={styles.smallIcon} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
