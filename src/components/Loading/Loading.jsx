import styles from "./Loading.module.css";


const TITLE_WIDTHS = ["72%", "58%", "80%", "64%", "76%", "52%"];
const META_WIDTHS = ["66%", "78%", "54%", "70%"];

function SkeletonCard({ index }) {
  return (
    <div className={styles.card} style={{ "--ld-delay": `${index * 70}ms` }}>
      <div className={`${styles.poster} ${styles.shimmer}`}>
        <div className={styles.grain} />
        <div className={styles.rings} />
        <div className={styles.chip} />
        <div className={styles.plate}>
          <div className={styles.plateRule} />
          <div className={`${styles.bar} ${styles.barPlate}`} />
          <div className={`${styles.bar} ${styles.barPlateSmall}`} />
        </div>
      </div>

      <div className={styles.titleRow}>
        <div
          className={`${styles.bar} ${styles.barTitle} ${styles.shimmer}`}
          style={{ width: TITLE_WIDTHS[index % TITLE_WIDTHS.length] }}
        />
        <div className={`${styles.bar} ${styles.barRating} ${styles.shimmer}`} />
      </div>
      <div
        className={`${styles.bar} ${styles.barMeta} ${styles.shimmer}`}
        style={{ width: META_WIDTHS[index % META_WIDTHS.length] }}
      />
    </div>
  );
}

function Loading({
  variant = "grid",
  count = 8,
  label = "Loading movies",
  size = "md",
  inline = false,
  className = "",
}) {
  if (variant === "spinner") {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`${styles.root} ${styles.spinnerWrap} ${inline ? styles.inline : ""} ${className}`}
      >
        <div
          className={`${styles.spinner} ${size === "sm" ? styles.spinnerSm : ""}`}
          aria-hidden="true"
        >
          <span className={styles.ringOuter} />
          <span className={styles.ringArc} />
          <span className={styles.ringCore} />
        </div>
        <p className={styles.spinnerLabel}>{label}…</p>
      </div>
    );
  }

  return (
    <section
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`${styles.root} ${styles.grid} ${className}`}
    >
      <span className={styles.srOnly}>{label}…</span>

      <div className={styles.status} aria-hidden="true">
        <span className={styles.dot} />
        <span>{label}</span>
        <span className={styles.statusRule} />
      </div>

      <div className={styles.cards} aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <SkeletonCard key={i} index={i} />
        ))}
      </div>
    </section>
  );
}

export default Loading;
