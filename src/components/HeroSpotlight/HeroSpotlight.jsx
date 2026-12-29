import { useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Autoplay, EffectFade, Keyboard } from "swiper/modules";
import { Bookmark, Check, ChevronLeft, ChevronRight, Play } from "lucide-react";
import "swiper/css";
import "swiper/css/effect-fade";
import styles from "./HeroSpotlight.module.css";

const AUTOPLAY_DELAY = 5000;

function formatRuntime(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

/** One full-bleed slide. `movie` is a raw item from GET /api/movies. */
function HeroSlide({ movie, index, isActive, isSaved, onOpenDetails, onToggleSave }) {
  const { id, title, description, posterUrl, releaseDate, runtime, genres = [] } = movie;
  const year = releaseDate ? new Date(releaseDate).getUTCFullYear() : null;

  const meta = [
    genres[0],
    year,
    runtime ? formatRuntime(runtime) : null,
    typeof movie.rating === "number" ? `${movie.rating.toFixed(1)} / 10` : null,
  ].filter(Boolean);

  return (
    // inert: hidden slides can't be tabbed into or clicked
    <div className={styles.slide} inert={!isActive}>
      <div className={styles.media}>
        {posterUrl && (
          <img
            src={posterUrl}
            alt={isActive ? `${title} still` : ""}
            loading={index === 0 ? "eager" : "lazy"}
            referrerPolicy="no-referrer"
            className={styles.image}
          />
        )}
      </div>
      <div className={styles.scrimSide} aria-hidden="true" />
      <div className={styles.scrimBottom} aria-hidden="true" />

      <div className={styles.content}>
        <div className={styles.copy}>
          <p className={styles.meta}>
            <span className={styles.number}>No. {index + 1} Trending</span>
            {meta.map((item) => (
              <span key={item} className={styles.metaItem}>
                <span className={styles.dot} aria-hidden="true">
                  ·
                </span>
                <span className={styles.number}>{item}</span>
              </span>
            ))}
          </p>

          <h2 className={styles.title}>{title}</h2>

          {description && <p className={styles.logline}>{description}</p>}

          {movie.director && (
            <p className={styles.credit}>
              Directed by <span>{movie.director}</span>
            </p>
          )}

          <div className={styles.actions}>
            <button
              type="button"
              onClick={() => onOpenDetails?.(movie, true)}
              className={`${styles.button} ${styles.primary}`}
            >
              <Play className={`${styles.icon} ${styles.playIcon}`} aria-hidden="true" />
              <span>Watch Preview</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenDetails?.(movie, false)}
              className={`${styles.button} ${styles.secondary}`}
            >
              Film Details
            </button>

            <button
              type="button"
              onClick={() => onToggleSave?.(id)}
              aria-pressed={isSaved}
              aria-label={isSaved ? `Remove ${title} from watchlist` : `Save ${title} to watchlist`}
              className={`${styles.button} ${styles.save} ${isSaved ? styles.saved : ""}`}
            >
              {isSaved ? (
                <Check className={styles.icon} aria-hidden="true" />
              ) : (
                <Bookmark className={styles.icon} aria-hidden="true" />
              )}
              <span>{isSaved ? "Saved" : "Save"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


function HeroSpotlight({ movies = [], savedIds, onToggleSave, onOpenDetails }) {
  const [swiper, setSwiper] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion] = useState(prefersReducedMotion);
  const sectionRef = useRef(null);

  if (movies.length === 0) return null;

  const isSaved = (id) =>
    savedIds instanceof Set ? savedIds.has(id) : Boolean(savedIds?.includes?.(id));

  const hasMany = movies.length > 1;

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label="Featured films"
      className={styles.hero}
    >
      <Swiper
        modules={[EffectFade, Autoplay, Keyboard, A11y]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        speed={reducedMotion ? 0 : 700}
        rewind={hasMany}
        allowTouchMove={hasMany}
        keyboard={{ enabled: true }}
        autoplay={
          hasMany && !reducedMotion
            ? { delay: AUTOPLAY_DELAY, pauseOnMouseEnter: true, disableOnInteraction: false }
            : false
        }
        onSwiper={setSwiper}
        onSlideChange={(s) => setActiveIndex(s.activeIndex)}
        // Drives the fill of the active progress bar without re-rendering
        onAutoplayTimeLeft={(_, __, progress) => {
          sectionRef.current?.style.setProperty("--hero-progress", String(1 - progress));
        }}
        className={styles.swiper}
      >
        {movies.map((movie, index) => (
          <SwiperSlide key={movie.id}>
            <HeroSlide
              movie={movie}
              index={index}
              isActive={index === activeIndex}
              isSaved={isSaved(movie.id)}
              onOpenDetails={onOpenDetails}
              onToggleSave={onToggleSave}
            />
          </SwiperSlide>
        ))}
      </Swiper>

      {hasMany && (
        <div className={styles.controls}>
          <div className={styles.controlsInner}>
            <div className={styles.controlsRow}>
              <div className={styles.bars} role="tablist" aria-label="Featured film slides">
                {movies.map((movie, index) => {
                  const active = index === activeIndex;
                  return (
                    <button
                      key={movie.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Spotlight ${index + 1}: ${movie.title}`}
                      onClick={() => swiper?.slideTo(index)}
                      className={`${styles.bar} ${active ? styles.barActive : ""}`}
                    >
                      {active && <span className={styles.barFill} />}
                    </button>
                  );
                })}
              </div>

              <div className={styles.arrows}>
                <button
                  type="button"
                  onClick={() => swiper?.slidePrev()}
                  aria-label="Previous featured film"
                  className={styles.arrow}
                >
                  <ChevronLeft className={styles.icon} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => swiper?.slideNext()}
                  aria-label="Next featured film"
                  className={styles.arrow}
                >
                  <ChevronRight className={styles.icon} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default HeroSpotlight;
