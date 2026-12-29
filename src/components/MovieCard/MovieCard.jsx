import { Bookmark, Check, Star } from "lucide-react";
import FilmPoster from "../FilmPoster/FilmPoster.jsx";
import styles from "./MovieCard.module.css";

function formatRuntime(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
}

function MovieCard({ movie, isSaved = false, onToggleSave, onOpen }) {
  const { id, title, posterUrl, releaseDate, runtime, genres = [] } = movie;

  const year = releaseDate ? new Date(releaseDate).getUTCFullYear() : null;

  const posterMovie = { id, title, year, posterImage: posterUrl };
  const hasPhoto = Boolean(posterUrl);

  const metaParts = [
    genres.length ? genres.join(" / ") : null,
    year ? <span className={styles.number}>{year}</span> : null,
    runtime ? <span className={styles.number}>{formatRuntime(runtime)}</span> : null,
  ].filter(Boolean);

  return (
    <article className={styles.card}>
      <div className={styles.frame}>
        <button
          type="button"
          onClick={() => onOpen?.(movie)}
          className={styles.posterButton}
        >
          <FilmPoster
            movie={posterMovie}
            variant="poster"
            showPlateTitle={!hasPhoto}
            className={styles.poster}
          />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave?.(id);
          }}
          aria-label={
            isSaved ? `Remove ${title} from watchlist` : `Save ${title} to watchlist`
          }
          aria-pressed={isSaved}
          className={`${styles.saveButton} ${isSaved ? styles.saved : ""}`}
        >
          {isSaved ? (
            <Check className={styles.saveIcon} aria-hidden="true" />
          ) : (
            <Bookmark className={styles.saveIcon} aria-hidden="true" />
          )}
        </button>
      </div>

      <button
        type="button"
        onClick={() => onOpen?.(movie)}
        className={styles.infoButton}
      >
        <div className={styles.titleRow}>
          <h3 className={styles.title}>{title}</h3>
          {typeof movie.rating === "number" && (
            <span className={styles.rating}>
              <Star className={styles.starIcon} aria-hidden="true" />
              {movie.rating.toFixed(1)}
            </span>
          )}
        </div>

        {metaParts.length > 0 && (
          <p className={styles.meta}>
            {metaParts.map((part, i) => (
              <span key={i}>
                {i > 0 && (
                  <span className={styles.separator} aria-hidden="true">
                    ·
                  </span>
                )}
                {part}
              </span>
            ))}
          </p>
        )}
      </button>
    </article>
  );
}

export default MovieCard;
