import { Link } from "react-router";
import { ArrowLeft, Moon, Sun } from "lucide-react";
import loginArtwork from "../../assets/images/auth-login.jpg";
import registerArtwork from "../../assets/images/auth-register.jpg";
import styles from "./AuthLayout.module.css";

const CONTENT = {
  login: {
    artwork: loginArtwork,
    filmTitle: "Orbital Drift",
    filmCredit: "Directed by Sora Takahashi · 2026",
    quote: "“Beyond the last horizon, silence listens back.”",
    eyebrow: "Member Access",
    heading: "Welcome back",
    subheading: "Sign in to access your saved watchlist and personalized genre queue.",
    switchText: "New to Marquee?",
    switchLabel: "Create an account",
    switchTo: "/register",
  },
  register: {
    artwork: registerArtwork,
    filmTitle: "Salt Harbor",
    filmCredit: "Directed by Callum Reid · 2026",
    quote: "“Every lantern on the pier hides a name.”",
    eyebrow: "New Membership",
    heading: "Create your account",
    subheading:
      "Join Marquee to save films, follow trending releases, and curate your next screening.",
    switchText: "Already have an account?",
    switchLabel: "Sign in",
    switchTo: "/login",
  },
};

/**
 * Full-screen split layout for the login and register pages.
 *
 * Props:
 *  - mode:          "login" | "register"
 *  - theme:         "light" | "dark" (which icon the theme button shows)
 *  - onToggleTheme: () => void
 *  - children:      the form (<LoginForm /> or <RegisterForm />)
 */
function AuthLayout({ mode = "login", theme = "dark", onToggleTheme, children }) {
  const content = CONTENT[mode];
  const isLogin = mode === "login";

  return (
    <div className={styles.page}>
      {/* Left: film photo (desktop only) */}
      <aside className={styles.aside}>
        <img
          src={content.artwork}
          alt={`${content.filmTitle} film still`}
          className={styles.asideImage}
        />
        <div className={styles.asideShade} aria-hidden="true" />

        <div className={styles.asideTop}>
          <Link to="/" className={`${styles.asideBrand} ${styles.display}`}>
            Marquee
          </Link>
        </div>

        <div className={styles.asideBottom}>
          <p className={`${styles.quote} ${styles.display}`}>{content.quote}</p>
          <div className={styles.quoteRule} />
          <p className={styles.filmTitle}>{content.filmTitle}</p>
          <p className={styles.filmCredit}>{content.filmCredit}</p>
        </div>
      </aside>

      {/* Right: form */}
      <main className={styles.main}>
        <div className={styles.topBar}>
          <Link to="/" className={`${styles.mobileBrand} ${styles.display}`}>
            Marquee
          </Link>

          <Link to="/" className={styles.backLink}>
            <ArrowLeft className={styles.icon} aria-hidden="true" />
            <span>Back to Home</span>
          </Link>

          <div className={styles.topActions}>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Light mode" : "Dark mode"}
              className={styles.themeButton}
            >
              {theme === "dark" ? (
                <Sun className={styles.icon} aria-hidden="true" />
              ) : (
                <Moon className={styles.icon} aria-hidden="true" />
              )}
            </button>

            <nav className={styles.switcher} aria-label="Account pages">
              <Link
                to="/login"
                aria-current={isLogin ? "page" : undefined}
                className={`${styles.tab} ${isLogin ? styles.tabActive : ""}`}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                aria-current={!isLogin ? "page" : undefined}
                className={`${styles.tab} ${!isLogin ? styles.tabActive : ""}`}
              >
                Register
              </Link>
            </nav>
          </div>
        </div>

        <div className={styles.content}>
          <div>
            <p className={styles.eyebrow}>{content.eyebrow}</p>
            <h1 className={`${styles.heading} ${styles.display}`}>{content.heading}</h1>
            <p className={styles.subheading}>{content.subheading}</p>
          </div>

          {children}

          <p className={styles.switchLine}>
            {content.switchText}{" "}
            <Link to={content.switchTo} className={styles.switchLink}>
              {content.switchLabel}
            </Link>
          </p>
        </div>

        <p className={styles.copyright}>© 2026 Marquee</p>
      </main>
    </div>
  );
}

export default AuthLayout;
