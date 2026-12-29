import { useId, useState } from "react";
import styles from "./FilmPoster.module.css";

// Used when a movie has no artTheme (e.g. data from the backend).
const DEFAULT_ART_THEME = {
  bgFrom: "#1C160C",
  bgTo: "#09090B",
  accent: "#E2B466",
  motif: "arch",
  edition: "Selection",
};

function MotifArtwork({ motif, accent }) {
  // Unique id so several posters on one page don't share one SVG gradient.
  const glowId = useId();
  const svgProps = {
    viewBox: "0 0 300 400",
    className: styles.motif,
    "aria-hidden": true,
  };

  switch (motif) {
    case "eclipse":
      return (
        <svg {...svgProps}>
          <defs>
            <radialGradient id={glowId} cx="50%" cy="42%" r="48%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
              <stop offset="45%" stopColor={accent} stopOpacity="0.12" />
              <stop offset="100%" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="300" height="400" fill={`url(#${glowId})`} />
          <circle cx="150" cy="170" r="78" fill="none" stroke={accent} strokeOpacity="0.35" strokeWidth="0.9" />
          <circle cx="150" cy="170" r="56" fill="#09090B" fillOpacity="0.88" />
          <circle cx="150" cy="170" r="56" fill="none" stroke={accent} strokeOpacity="0.6" strokeWidth="1.2" />
          <line x1="28" y1="170" x2="272" y2="170" stroke={accent} strokeOpacity="0.22" strokeWidth="0.75" />
          <circle cx="150" cy="170" r="106" fill="none" stroke={accent} strokeOpacity="0.12" strokeDasharray="2 6" />
        </svg>
      );
    case "monolith":
      return (
        <svg {...svgProps}>
          <rect x="112" y="42" width="76" height="248" fill="#070709" stroke={accent} strokeOpacity="0.55" strokeWidth="1" />
          <line x1="150" y1="42" x2="150" y2="290" stroke={accent} strokeOpacity="0.25" strokeWidth="0.8" />
          <path d="M24 290 L112 230 L188 230 L276 290 Z" fill={accent} fillOpacity="0.08" />
          <line x1="24" y1="290" x2="276" y2="290" stroke={accent} strokeOpacity="0.3" strokeWidth="0.8" />
        </svg>
      );
    case "waves":
      return (
        <svg {...svgProps}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path
              key={i}
              d={`M -20 ${125 + i * 24} Q 75 ${100 + i * 24}, 150 ${125 + i * 24} T 320 ${125 + i * 24}`}
              fill="none"
              stroke={accent}
              strokeOpacity={0.14 + i * 0.055}
              strokeWidth={i === 3 ? 1.4 : 0.9}
            />
          ))}
          <circle cx="212" cy="88" r="18" fill={accent} fillOpacity="0.22" />
          <circle cx="212" cy="88" r="8" fill={accent} fillOpacity="0.55" />
        </svg>
      );
    case "spiral":
      return (
        <svg {...svgProps}>
          {[28, 48, 68, 88, 108, 128].map((r, i) => (
            <circle
              key={r}
              cx="150"
              cy="176"
              r={r}
              fill="none"
              stroke={accent}
              strokeOpacity={0.5 - i * 0.065}
              strokeWidth={i === 0 ? 1.3 : 0.8}
              strokeDasharray={i % 2 === 1 ? "4 6" : undefined}
            />
          ))}
          <circle cx="150" cy="176" r="4" fill={accent} fillOpacity="0.85" />
        </svg>
      );
    case "grid":
      return (
        <svg {...svgProps}>
          {[70, 110, 150, 190, 230].map((x) => (
            <line key={x} x1={x} y1="56" x2={x} y2="278" stroke={accent} strokeOpacity="0.16" strokeWidth="0.75" />
          ))}
          {[96, 136, 176, 216, 256].map((y) => (
            <line key={y} x1="48" y1={y} x2="252" y2={y} stroke={accent} strokeOpacity="0.16" strokeWidth="0.75" />
          ))}
          <rect x="110" y="136" width="80" height="80" fill={accent} fillOpacity="0.14" stroke={accent} strokeOpacity="0.6" strokeWidth="1" />
        </svg>
      );
    case "prism":
      return (
        <svg {...svgProps}>
          <polygon points="150,58 242,250 58,250" fill={accent} fillOpacity="0.06" stroke={accent} strokeOpacity="0.5" strokeWidth="1" />
          <polygon points="150,104 208,236 92,236" fill="none" stroke={accent} strokeOpacity="0.28" strokeWidth="0.8" />
          <line x1="150" y1="58" x2="150" y2="250" stroke={accent} strokeOpacity="0.24" strokeWidth="0.8" />
        </svg>
      );
    case "horizon":
      return (
        <svg {...svgProps}>
          {[140, 158, 178, 200, 224, 250].map((y, idx) => (
            <line
              key={y}
              x1="28"
              y1={y}
              x2="272"
              y2={y}
              stroke={accent}
              strokeOpacity={0.18 + idx * 0.06}
              strokeWidth={idx === 2 ? 1.5 : 0.85}
            />
          ))}
          <path d="M28 250 L150 140 L272 250" fill="none" stroke={accent} strokeOpacity="0.35" strokeWidth="0.9" />
          <line x1="150" y1="140" x2="150" y2="250" stroke={accent} strokeOpacity="0.2" strokeWidth="0.8" />
        </svg>
      );
    case "arch":
    default:
      return (
        <svg {...svgProps}>
          <path d="M 86 276 L 86 154 A 64 64 0 0 1 214 154 L 214 276" fill={accent} fillOpacity="0.08" stroke={accent} strokeOpacity="0.55" strokeWidth="1.1" />
          <path d="M 108 276 L 108 158 A 42 42 0 0 1 192 158 L 192 276" fill="none" stroke={accent} strokeOpacity="0.28" strokeWidth="0.85" />
          <line x1="60" y1="276" x2="240" y2="276" stroke={accent} strokeOpacity="0.3" strokeWidth="0.8" />
        </svg>
      );
  }
}


function FilmPoster({
  movie,
  variant = "poster",
  className = "",
  showPlateTitle = true,
  priority = false,
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const theme = { ...DEFAULT_ART_THEME, ...movie.artTheme };

  const src =
    variant === "widescreen"
      ? movie.heroImage ?? movie.posterImage
      : movie.posterImage ?? movie.heroImage;

  if (src && !imageFailed) {
    return (
      <div
        className={`${styles.photo} ${className}`}
        style={{
          backgroundImage: `linear-gradient(155deg, ${theme.bgFrom}, ${theme.bgTo})`,
        }}
      >
        <img
          src={src}
          alt={`${movie.title} film still`}
          referrerPolicy="no-referrer"
          loading={priority ? "eager" : "lazy"}
          onError={() => setImageFailed(true)}
          className={styles.image}
        />
      </div>
    );
  }

  return (
    <div
      className={`${styles.plate} ${className}`}
      style={{
        backgroundImage: `radial-gradient(circle at 50% 35%, ${theme.bgFrom} 0%, ${theme.bgTo} 82%)`,
      }}
    >
      <div className={styles.grain} />
      <MotifArtwork motif={theme.motif} accent={theme.accent} />

      <div className={styles.plateTop}>
        <span>{theme.edition}</span>
        <span className={styles.year}>{movie.year}</span>
      </div>

      {showPlateTitle && (
        <div className={styles.plateBottom}>
          <div className={styles.rule} style={{ backgroundColor: theme.accent }} />
          <p className={styles.plateTitle}>{movie.title}</p>
          {movie.director && <p className={styles.plateDirector}>{movie.director}</p>}
        </div>
      )}
    </div>
  );
}

export default FilmPoster;
